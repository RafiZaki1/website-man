<?php

use App\Models\Page;
use App\Models\Program;
use App\Support\Placeholder;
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

it('drops placeholder paragraphs and list items from public html', function () {
    $html = '<p>Isi asli.</p><p>[ISI: jam layanan dari Humas]</p><ul><li>[placeholder: biaya]</li></ul><p>Deskripsi belum tersedia</p><h2>Lanjut</h2>';
    expect(Placeholder::strip($html))->toBe('<p>Isi asli.</p><h2>Lanjut</h2>')
        ->and(Placeholder::text('[Deskripsi program belum tersedia]'))->toBeNull()
        ->and(Placeholder::text('Asrama santri.'))->toBe('Asrama santri.');
});

it('never shows placeholder text on the public pages', function () {
    Page::where('slug', 'mahad-fazat')->update(['body' => '<p>Asrama santri.</p><p>[ISI: kuota santri dari pengelola]</p>']);
    Program::where('slug', 'madrasah-riset')->update(['description' => '[ISI: deskripsi program Madrasah Riset dari Humas]']);

    foreach (['/program', '/mahad', '/perpustakaan', '/halaman/mahad-fazat', '/program/bidang-kesiswaan'] as $url) {
        $html = $this->get($url)->assertOk()->getContent();
        expect($html)->not->toContain('[ISI')->not->toContain('belum tersedia')->not->toContain('[placeholder');
    }
});

it('gives a program its own page only when it has something to show', function () {
    $this->get('/program')->assertInertia(fn (Assert $page) => $page
        ->component('Site/Programs')
        ->where('bidang', fn ($items) => collect($items)->firstWhere('slug', 'bidang-kesiswaan')['has_page'] === true)
        ->where('unggulan', fn ($items) => collect($items)->firstWhere('slug', 'madrasah-adiwiyata')['has_page'] === false));

    $this->get('/program/bidang-kesiswaan')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('Site/Program')->where('program.title', 'Bidang Kesiswaan')->where('related', fn ($r) => count($r) > 0));
    $this->get('/program/madrasah-adiwiyata')->assertNotFound();

    Program::where('slug', 'madrasah-adiwiyata')->update(['body' => '<p>Gerakan peduli lingkungan.</p>']);
    $this->get('/program/madrasah-adiwiyata')->assertOk();
});
