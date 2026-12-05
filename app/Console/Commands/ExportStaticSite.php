<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

/**
 * Writes the public site as plain HTML files, so it can be served by a static host (Vercel)
 * with no PHP or database. Each page is rendered in-process by the normal HTTP stack.
 *
 * Run through `npm run export:static`, which builds the front end in static mode first.
 * The admin panel, login and anything that writes data are not exported.
 */
class ExportStaticSite extends Command
{
    protected $signature = 'site:export {--out=dist : Output folder, relative to the project root}';

    protected $description = 'Export the public site as static HTML (for hosting without PHP/MySQL)';

    /** Host the pages are rendered under; every occurrence is stripped so links stay root-relative. */
    private const BASE = 'http://static-export.invalid';

    /** The news list paginates by this many posts (PostController::index). */
    private const PER_PAGE = 13;

    private Kernel $kernel;

    private string $out;

    public function handle(Kernel $kernel): int
    {
        $this->kernel = $kernel;
        $this->out = base_path($this->option('out'));

        if (! File::exists(public_path('build/manifest.json'))) {
            $this->error('public/build belum ada. Jalankan: npm run export:static');

            return self::FAILURE;
        }

        File::deleteDirectory($this->out);
        File::ensureDirectoryExists($this->out);

        // Rendering pages counts post views and writes sessions and caches; none of that should stick.
        DB::beginTransaction();
        try {
            $count = $this->exportPages();
            $this->exportSearchIndex();
        } finally {
            DB::rollBack();
        }

        $this->copyAssets();
        $this->info("Selesai: {$count} halaman ditulis ke {$this->option('out')}/");

        return self::SUCCESS;
    }

    private function exportPages(): int
    {
        $pages = [
            '/' => 'index.html',
            '/profil' => 'profil.html',
            '/program' => 'program.html',
            '/galeri' => 'galeri.html',
            '/majalah' => 'majalah.html',
            '/perpustakaan' => 'perpustakaan.html',
            '/alumni' => 'alumni.html',
            '/mahad' => 'mahad.html',
        ];

        foreach (Page::where('is_published', true)->pluck('slug') as $slug) {
            $pages["/halaman/{$slug}"] = "halaman/{$slug}.html";
        }
        // Posts live under _s/ so no real "berita" folder competes with the /berita rewrites in vercel.json.
        foreach (Post::published()->pluck('slug') as $slug) {
            $pages["/berita/{$slug}"] = "_s/post/{$slug}.html";
        }
        $pages += $this->newsListPages();

        $bar = $this->output->createProgressBar(count($pages));
        foreach ($pages as $url => $file) {
            $this->render($url, $file, 200);
            $bar->advance();
        }
        $bar->finish();
        $this->newLine();

        $this->render('/__halaman-yang-tidak-ada__', '404.html', 404);

        return count($pages) + 1;
    }

    /**
     * Every combination of category, year and page the news list can show.
     * File names follow the pattern the vercel.json rewrites map query strings to.
     *
     * @return array<string, string>
     */
    private function newsListPages(): array
    {
        $categories = Category::whereHas('posts', fn ($q) => $q->published())->pluck('slug')->all();
        $years = Post::published()->selectRaw('YEAR(published_at) as y')->distinct()->pluck('y')->map(fn ($y) => (int) $y)->all();

        $pages = [];
        foreach ([null, ...$categories] as $cat) {
            foreach ([null, ...$years] as $year) {
                $total = Post::published()->inCategory($cat)->when($year, fn ($q) => $q->whereYear('published_at', $year))->count();
                $last = max(1, (int) ceil($total / self::PER_PAGE));
                for ($page = 1; $page <= $last; $page++) {
                    $query = http_build_query(array_filter(['kategori' => $cat, 'tahun' => $year, 'page' => $page > 1 ? $page : null]));
                    $file = sprintf('_s/berita/k-%s--t-%s--p-%d.html', $cat ?? 'all', $year ?? 'all', $page);
                    $pages['/berita'.($query ? "?{$query}" : '')] = $file;
                }
            }
        }

        return $pages;
    }

    private function render(string $url, string $file, int $expect): void
    {
        $request = Request::create(self::BASE.$url, 'GET');
        $response = $this->kernel->handle($request);
        $this->kernel->terminate($request, $response);

        if ($response->getStatusCode() !== $expect) {
            throw new \RuntimeException("{$url} menjawab {$response->getStatusCode()}, seharusnya {$expect}");
        }

        File::ensureDirectoryExists(dirname("{$this->out}/{$file}"));
        File::put("{$this->out}/{$file}", $this->relative($response->getContent()));
    }

    /**
     * Strips the render host so the files work on any domain. The host appears plain, JSON-escaped
     * (http:\/\/) and doubly escaped inside JSON strings (http:\\\/\\\/), so any run of backslashes is matched.
     */
    private function relative(string $html): string
    {
        foreach ([self::BASE, (string) config('app.url')] as $url) {
            $host = parse_url($url, PHP_URL_HOST);
            if (! $host) {
                continue;
            }
            $port = parse_url($url, PHP_URL_PORT);
            $authority = preg_quote($host.($port ? ":{$port}" : ''), '~');
            $html = preg_replace('~https?:(?:\\\\*/){2}'.$authority.'~', '', $html);
        }

        return $html;
    }

    /** Small index of every published post, filtered in the browser by the static news search. */
    private function exportSearchIndex(): void
    {
        $cards = Post::published()->with('category')->latest('published_at')->get()->map->toCard()->values();
        File::put("{$this->out}/cari.json", $this->relative($cards->toJson(JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)));
    }

    private function copyAssets(): void
    {
        foreach (File::files(public_path()) as $file) {
            // public/storage is the link to the upload folder, copied from its real location below.
            if (! in_array($file->getFilename(), ['index.php', '.htaccess', 'hot', 'storage'], true) && ! is_link($file->getPathname())) {
                File::copy($file->getPathname(), "{$this->out}/{$file->getFilename()}");
            }
        }
        File::copyDirectory(public_path('build'), "{$this->out}/build");
        // Uploaded images (posters, gallery, logo) are served from /storage, as on the live server.
        File::copyDirectory(storage_path('app/public'), "{$this->out}/storage");
        File::delete("{$this->out}/storage/.gitignore");
    }
}
