<?php

use App\Models\Category;
use App\Models\HomeSection;
use App\Models\Menu;
use App\Models\Page;
use App\Models\Post;
use App\Support\PublicCache;
use App\Support\Settings;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
    $this->seed();
    Settings::flush();
    PublicCache::flush();
});

it('renders home sections in the configured order and drops empty ones', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Home')
        ->where('sections.0.key', 'announcement')
        ->where('sections.1.key', 'hero')
        ->where('sections.1.data.photos', fn ($p) => count($p) === 1 && $p[0]['src'] === '/storage/settings/hero-gedung-madrasah.webp' && $p[0]['alt'] !== '')
        ->where('sections', fn ($s) => ! collect($s)->contains('key', 'alumni')));
});

it('hides a section the admin switched off', function () {
    HomeSection::where('key', 'stats')->update(['is_active' => false]);
    PublicCache::flush();

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('sections', fn ($s) => ! collect($s)->contains('key', 'stats')));
});

it('every stat on the home page names its source', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('sections', function ($s) {
        $stats = collect($s)->firstWhere('key', 'stats');

        return collect($stats['data']['items'])->every(fn ($i) => $i['source_label'] && $i['source_url']);
    }));
});

it('lists, filters and searches news', function () {
    $this->get('/berita')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Posts/Index')
        ->where('posts.total', 60)
        ->has('posts.data', 13));

    $this->get('/berita?kategori=prestasi')->assertInertia(fn (Assert $page) => $page
        ->where('posts.total', 16)
        ->where('posts.data', fn ($d) => collect($d)->every(fn ($p) => $p['category']['slug'] === 'prestasi')));

    $this->get('/berita?q=Wushu')->assertInertia(fn (Assert $page) => $page
        ->where('posts.data', fn ($d) => count($d) > 0 && collect($d)->every(fn ($p) => stripos($p['title'].$p['excerpt'], 'wushu') !== false)));

    $this->get('/berita?q=tidakadayangcocok')->assertInertia(fn (Assert $page) => $page->where('posts.total', 0));
});

it('rejects an invalid year filter', function () {
    $this->get('/berita?tahun=abc')->assertSessionHasErrors('tahun');
});

it('shows a published post and counts one view per session', function () {
    $post = Post::published()->first();

    $this->get("/berita/{$post->slug}")->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Posts/Show')
        ->where('post.title', $post->title)
        ->has('related'));
    $this->get("/berita/{$post->slug}");

    expect($post->fresh()->views)->toBe($post->views + 1);
});

it('links an article to the published posts just before and after it', function () {
    $cat = Category::first();
    Post::create(['category_id' => $cat->id, 'title' => 'Lama', 'slug' => 'uji-lama', 'status' => 'published', 'published_at' => now()->subYears(30)]);
    Post::create(['category_id' => $cat->id, 'title' => 'Tengah', 'slug' => 'uji-tengah', 'status' => 'published', 'published_at' => now()->subYears(30)->addDay()]);
    Post::create(['category_id' => $cat->id, 'title' => 'Draf', 'slug' => 'uji-draf', 'status' => 'draft', 'published_at' => now()->subYears(30)->addDays(2)]);

    $this->get('/berita/uji-tengah')->assertInertia(fn (Assert $page) => $page
        ->where('older.slug', 'uji-lama')
        ->where('newer.slug', fn ($slug) => $slug !== null && $slug !== 'uji-draf'));
    $this->get('/berita/uji-lama')->assertInertia(fn (Assert $page) => $page->where('older', null)->where('newer.slug', 'uji-tengah'));
});

it('gives the history page its timeline and lists the other pages beside it', function () {
    $this->get('/halaman/sejarah')->assertInertia(fn (Assert $page) => $page
        ->component('Site/Page')
        ->has('timeline', 6)
        ->where('others', fn ($others) => count($others) > 0 && collect($others)->pluck('slug')->doesntContain('sejarah')));
    $this->get('/halaman/zona-integritas')->assertInertia(fn (Assert $page) => $page->has('timeline', 0));
});

it('returns 404 for drafts and future posts', function () {
    $cat = Category::first();
    Post::create(['category_id' => $cat->id, 'title' => 'Draf', 'slug' => 'draf-uji', 'status' => 'draft', 'published_at' => now()->subDay()]);
    Post::create(['category_id' => $cat->id, 'title' => 'Nanti', 'slug' => 'nanti-uji', 'status' => 'scheduled', 'published_at' => now()->addDay()]);

    $this->get('/berita/draf-uji')->assertNotFound();
    $this->get('/berita/nanti-uji')->assertNotFound();
    $this->get('/berita/tidak-ada')->assertNotFound();
});

it('lists achievements with their level, year and article', function () {
    $this->get('/prestasi')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Site/Achievements')
        ->where('items', fn ($items) => count($items) > 0
            && collect($items)->every(fn ($a) => $a['url'] === null || str_starts_with($a['url'], '/berita/'))
            && collect($items)->pluck('year')->filter()->values()->all() === collect($items)->pluck('year')->filter()->sortDesc()->values()->all())
        ->has('stories'));
});

it('redirects the header search and the removed staff page', function () {
    $this->get('/cari?q=osn')->assertRedirect('/berita?q=osn');
    $this->get('/guru')->assertRedirect('/profil')->assertStatus(301);
});

it('renders every public page', function (string $url, string $component) {
    $this->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/profil', 'Site/Profile'],
    ['/program', 'Site/Programs'],
    ['/galeri', 'Site/Gallery'],
    ['/majalah', 'Site/Magazines'],
    ['/perpustakaan', 'Site/Library'],
    ['/alumni', 'Site/Alumni'],
    ['/mahad', 'Site/Mahad'],
    ['/halaman/sejarah', 'Site/Page'],
    ['/halaman/standar-pelayanan-publik', 'Site/Page'],
]);

it('hides unpublished pages', function () {
    Page::where('slug', 'sejarah')->update(['is_published' => false]);

    $this->get('/halaman/sejarah')->assertNotFound();
});

it('serves media as root-relative paths so any host works', function () {
    expect(Settings::url('posts/a.webp'))->toBe('/storage/posts/a.webp')
        ->and(Settings::url('https://x.test/a.png'))->toBe('https://x.test/a.png');
});

it('keeps internal menu links pointing at routes that exist', function () {
    $urls = Menu::pluck('url')->filter(fn ($u) => $u && str_starts_with($u, '/'))->unique();

    foreach ($urls as $url) {
        $path = strtok($url, '#');
        $status = $this->get($path)->status();
        expect(in_array($status, [200, 302], true))->toBeTrue("{$url} returned {$status}");
    }
});

it('shows a branded 404 page with the site chrome', function () {
    $this->get('/alamat-yang-tidak-ada')->assertNotFound()->assertInertia(fn (Assert $page) => $page
        ->component('Error')
        ->where('status', 404)
        ->where('site.site_name', 'MAN 2 Mojokerto')
        ->has('menus.header'));
});

test('sanitizer keeps editorial structure and drops scripts and foreign iframes', function () {
    $html = clean('<h2>Visi</h2><table><tr><th>NPSN</th><td>1</td></tr></table><blockquote>q</blockquote><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)">x</a>');

    expect($html)->toContain('<h2>Visi</h2>')->toContain('<table>')->toContain('<blockquote>')
        ->not->toContain('<script')->not->toContain('<iframe')->not->toContain('javascript:');
});
