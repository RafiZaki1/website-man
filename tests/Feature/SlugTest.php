<?php

use App\Models\Category;
use App\Models\Post;
use App\Models\Redirect;
use App\Support\PostSlugs;
use App\Support\PublicCache;
use App\Support\Settings;
use App\Support\Slug;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->seed();
    Settings::flush();
    PublicCache::flush();
});

it('cuts slugs at a word boundary within the limit', function () {
    $slug = Slug::make('Gemilang di Arena Anggar, Alifah Naura Yasmin Raih Juara 1 Kejuaraan Kabupaten Mojokerto 2026');
    expect(strlen($slug))->toBeLessThanOrEqual(Slug::MAX)
        ->and($slug)->toBe('gemilang-di-arena-anggar-alifah-naura-yasmin-raih-juara-1-kejuaraan-kabupaten')
        ->and(Slug::make('Agenda Akademik 2026/2027'))->toBe('agenda-akademik-2026-2027')
        ->and(Slug::unique('Agenda Akademik', fn ($s) => $s === 'agenda-akademik'))->toBe('agenda-akademik-2');
});

it('leaves no post slug longer than the limit after seeding', function () {
    expect(Post::pluck('slug')->every(fn ($s) => strlen($s) <= Slug::MAX && ! str_ends_with($s, '-')))->toBeTrue()
        ->and(Redirect::count())->toBeGreaterThan(0);
});

it('answers an old truncated slug with a 301 to the new address, keeping the query', function () {
    $r = Redirect::where('from_path', 'like', '/berita/tingkatkan-kenyamanan-belajar%')->firstOrFail();
    expect($r->from_path)->toEndWith('-renovasi-ke');

    $this->get($r->from_path.'?utm=wa')->assertStatus(301)->assertRedirect($r->to_path.'?utm=wa');
    $this->get($r->to_path)->assertOk();
});

it('regenerates a long slug, records the redirect and rewrites links to it', function () {
    $cat = Category::firstOrFail();
    $old = str_repeat('kata-', 20).'terpot';
    Post::create(['category_id' => $cat->id, 'title' => str_repeat('Kata ', 20).'Terpotong Panjang', 'slug' => $old, 'status' => 'published', 'published_at' => now()]);
    Post::create(['category_id' => $cat->id, 'title' => 'Rujukan', 'slug' => 'rujukan', 'body' => "<p><a href=\"/berita/{$old}\">baca</a></p>", 'status' => 'published', 'published_at' => now()]);

    $changed = PostSlugs::regenerate();

    $new = $changed[$old];
    expect(strlen($new))->toBeLessThanOrEqual(Slug::MAX)
        ->and(Redirect::target("/berita/{$old}"))->toBe("/berita/{$new}")
        ->and(Post::where('slug', 'rujukan')->value('body'))->toContain("/berita/{$new}\"");
});

it('keeps the old address working when an editor renames a slug, without redirect chains', function () {
    Redirect::record('/berita/a', '/berita/b');
    Redirect::record('/berita/b', '/berita/c');

    expect(Redirect::target('/berita/a'))->toBe('/berita/c')
        ->and(Redirect::target('/berita/b'))->toBe('/berita/c');
});
