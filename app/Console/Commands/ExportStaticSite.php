<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\Page;
use App\Models\Post;
use App\Models\Program;
use App\Models\Redirect;
use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Process\Process;

/**
 * Writes the public site as plain HTML files, so it can be served by a static host (Vercel)
 * with no PHP or database. Each page is rendered in-process by the normal HTTP stack.
 *
 * Run through `npm run export:static`, which builds the front end in static mode first.
 * The admin panel, login and anything that writes data are not exported.
 */
class ExportStaticSite extends Command
{
    protected $signature = 'site:export
        {--out=dist : Output folder, relative to the project root}
        {--config=vercel.json : Where to write the Vercel routing file, relative to the project root}
        {--no-ssr : Write pages without server rendering (only the data for the browser to draw)}';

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

        $ssr = $this->option('no-ssr') ? null : $this->startSsr();
        if ($ssr === false) {
            return self::FAILURE;
        }

        // Rendering pages counts post views and writes sessions and caches; none of that should stick.
        DB::beginTransaction();
        try {
            $count = $this->exportPages();
            $this->exportSearchIndex();
            $this->render('/robots.txt', 'robots.txt', 200);
            $this->render('/sitemap.xml', 'sitemap.xml', 200);
        } finally {
            DB::rollBack();
            $ssr?->stop();
        }

        $this->copyAssets();
        $this->writeVercelConfig();
        $this->info("Selesai: {$count} halaman ditulis ke {$this->option('out')}/");

        return self::SUCCESS;
    }

    private function exportPages(): int
    {
        $pages = [
            '/' => 'index.html',
            '/prestasi' => 'prestasi.html',
            '/profil' => 'profil.html',
            '/program' => 'program.html',
            '/galeri' => 'galeri.html',
            '/majalah' => 'majalah.html',
            '/perpustakaan' => 'perpustakaan.html',
            '/alumni' => 'alumni.html',
            '/mahad' => 'mahad.html',
        ];

        foreach (Program::withDetailPage()->pluck('slug') as $slug) {
            $pages["/program/{$slug}"] = "program/{$slug}.html";
        }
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
     * Starts the Inertia SSR server (bootstrap/ssr/ssr.js) for the length of the export, so every file
     * carries its text, meta tags and JSON-LD in the HTML itself.
     */
    private function startSsr(): Process|false
    {
        $bundle = base_path('bootstrap/ssr/ssr.js');
        if (! File::exists($bundle)) {
            $this->error('bootstrap/ssr/ssr.js belum ada. Jalankan: npm run export:static (atau tambahkan --no-ssr).');

            return false;
        }

        $url = rtrim((string) config('inertia.ssr.url', 'http://127.0.0.1:13714'), '/');
        $process = new Process(['node', $bundle]);
        $process->setTimeout(null);
        $process->start();

        for ($i = 0; $i < 100; $i++) {
            try {
                if (Http::timeout(1)->get("{$url}/health")->successful()) {
                    config(['inertia.ssr.enabled' => true, 'inertia.ssr.ensure_bundle_exists' => false]);

                    return $process;
                }
            } catch (\Throwable) {
                // not listening yet
            }
            if (! $process->isRunning()) {
                break;
            }
            usleep(100_000);
        }
        $process->stop();
        $this->error('Server SSR tidak mau jalan: '.trim($process->getErrorOutput()));

        return false;
    }

    /**
     * Every combination of category, year and page the news list can show.
     * File names follow the pattern the vercel.json rewrites map query strings to.
     *
     * @return array<string, string>
     */
    private function newsListPages(): array
    {
        // Empty categories too: menus may link to them, and the list then shows its "no posts yet" state.
        $categories = Category::pluck('slug')->all();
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
        // A page that silently fell back to browser-only rendering would ship without its text and meta tags.
        if (config('inertia.ssr.enabled') && str_ends_with($file, '.html') && ! str_contains($response->getContent(), 'og:title')) {
            throw new \RuntimeException("{$url} tidak dirender server (SSR): og:title tidak ada di HTML");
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
        $public = parse_url((string) config('site.url'), PHP_URL_HOST);
        foreach ([self::BASE, (string) config('app.url')] as $url) {
            $host = parse_url($url, PHP_URL_HOST);
            // Canonical links and link previews must keep the public address.
            if (! $host || $host === $public) {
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

    /**
     * vercel.json is generated, so the moved addresses in the redirects table and the news-list
     * file names always match what was exported. Destinations carry no .html: with cleanUrls
     * Vercel only serves a page under its extensionless name.
     */
    private function writeVercelConfig(): void
    {
        $redirects = [['source' => '/guru', 'destination' => '/profil', 'statusCode' => 301]];
        foreach (Redirect::orderBy('from_path')->get() as $r) {
            // Vercel reads sources as path patterns; anything beyond plain path characters is skipped.
            if (preg_match('~^/[A-Za-z0-9/_-]+$~', $r->from_path)) {
                $redirects[] = ['source' => $r->from_path, 'destination' => $r->to_path, 'statusCode' => 301];
            }
        }

        // Free-text search has no pre-built page; the first list page filters cari.json in the browser.
        $rewrites = [['source' => '/berita', 'has' => [['type' => 'query', 'key' => 'q']], 'destination' => '/_s/berita/k-all--t-all--p-1']];
        $params = ['kategori' => ['k', '[a-z0-9-]+'], 'tahun' => ['t', '\d{4}'], 'page' => ['p', '\d+']];
        // Every combination of the three filters, the most specific first.
        foreach ([['kategori', 'tahun', 'page'], ['kategori', 'tahun'], ['kategori', 'page'], ['tahun', 'page'], ['kategori'], ['tahun'], ['page'], []] as $set) {
            $has = array_map(fn ($key) => ['type' => 'query', 'key' => $key, 'value' => "(?<{$params[$key][0]}>{$params[$key][1]})"], $set);
            $part = fn ($key, $default) => in_array($key, $set, true) ? ":{$params[$key][0]}" : $default;
            $rewrites[] = array_filter([
                'source' => '/berita',
                'has' => $has ?: null,
                'destination' => '/_s/berita/k-'.$part('kategori', 'all').'--t-'.$part('tahun', 'all').'--p-'.$part('page', '1'),
            ]);
        }
        $rewrites[] = ['source' => '/berita/:slug', 'destination' => '/_s/post/:slug'];

        $headers = [
            ['source' => '/build/(.*)', 'headers' => [['key' => 'Cache-Control', 'value' => 'public, max-age=31536000, immutable']]],
        ];
        if (! config('site.indexable')) {
            $headers[] = ['source' => '/(.*)', 'headers' => [['key' => 'X-Robots-Tag', 'value' => 'noindex, nofollow']]];
        }

        $config = [
            '$schema' => 'https://openapi.vercel.sh/vercel.json',
            'framework' => null,
            'installCommand' => 'echo "Situs statis: tidak ada yang perlu dipasang"',
            'buildCommand' => 'echo "Situs statis: folder dist dibuat di komputer lokal dengan npm run export:static"',
            'outputDirectory' => 'dist',
            'cleanUrls' => true,
            'trailingSlash' => false,
            'redirects' => $redirects,
            'rewrites' => $rewrites,
            'headers' => $headers,
        ];

        File::put(base_path($this->option('config')), json_encode($config, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n");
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
