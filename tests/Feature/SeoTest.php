<?php

use App\Models\Post;
use App\Support\PublicCache;
use App\Support\Settings;
use App\Support\Slug;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('public');
    $this->seed();
    Settings::flush();
    PublicCache::flush();
});

it('keeps the demo out of search engines until indexing is switched on', function () {
    config(['site.indexable' => false]);

    $this->get('/robots.txt')->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertSee("User-agent: *\nDisallow: /", false);
    $this->get('/')->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn (Assert $page) => $page->where('seo.indexable', false));

    $xml = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')->getContent();
    expect(simplexml_load_string($xml))->not->toBeFalse()->and(substr_count($xml, '<url>'))->toBe(0);
});

it('opens robots.txt and fills the sitemap on the real domain', function () {
    config(['site.indexable' => true, 'site.url' => 'https://man2mojokerto.sch.id']);

    $this->get('/robots.txt')->assertHeaderMissing('X-Robots-Tag')
        ->assertSee('Allow: /', false)->assertSee('Sitemap: https://man2mojokerto.sch.id/sitemap.xml', false);

    $xml = $this->get('/sitemap.xml')->getContent();
    expect(simplexml_load_string($xml))->not->toBeFalse();
    preg_match_all('~<loc>([^<]+)</loc>~', $xml, $m);
    $locs = collect($m[1]);
    $post = Post::published()->latest('published_at')->first();
    expect($locs)->toContain('https://man2mojokerto.sch.id/prestasi')
        ->toContain("https://man2mojokerto.sch.id/berita/{$post->slug}")
        ->toContain('https://man2mojokerto.sch.id/halaman/sejarah')
        ->and($locs->count())->toBe(count(\App\Http\Controllers\SeoController::PAGES) + \App\Models\Program::withDetailPage()->count() + \App\Models\Page::where('is_published', true)->count() + Post::published()->count());
});

it('gives each page a canonical path, keeping only the news filters', function () {
    $this->get('/berita?kategori=prestasi&utm_source=wa')->assertInertia(fn (Assert $page) => $page
        ->where('seo.url', 'https://contoh.sch.id')->where('seo.path', '/berita?kategori=prestasi'));
    $this->get('/profil?ref=x')->assertInertia(fn (Assert $page) => $page->where('seo.path', '/profil'));
});

it('answers an unknown address with a real 404 and no canonical', function () {
    $this->get('/halaman-yang-tidak-pernah-ada')->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('Error')->where('seo.path', null)->where('seo.indexable', false));
});

it('does not end a shortened slug on a joining word', function () {
    expect(Slug::make('Tingkatkan Kenyamanan Belajar, MAN 2 Mojokerto Kebagian Program Pembangunan dan Renovasi Kelas'))
        ->toBe('tingkatkan-kenyamanan-belajar-man-2-mojokerto-kebagian-program-pembangunan')
        ->and(Post::pluck('slug')->filter(fn ($s) => preg_match('/-('.implode('|', Slug::DANGLING).')$/', $s)))->toBeEmpty();
});
