<?php

use App\Models\Menu;
use App\Models\Setting;
use App\Support\Settings;
use Database\Seeders\MenuSeeder;
use Database\Seeders\SettingSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([SettingSeeder::class, MenuSeeder::class]);
    Settings::flush();
});

it('renders the home page with theme variables and settings', function () {
    $this->get('/')
        ->assertOk()
        ->assertSee('--p:#0b5d4b', false)
        ->assertSee('--d:#062f26', false)
        ->assertInertia(fn (Assert $page) => $page
            ->component('Home')
            ->where('site.site_name', 'MAN 2 Mojokerto')
            ->where('site.phone', '0321322468'));
});

it('places the theme variables after the bundled stylesheet so they win', function () {
    $html = $this->get('/')->getContent();

    $style = strpos($html, '<style>:root{');
    $css = strpos($html, 'rel="stylesheet"');

    expect($style)->not->toBeFalse()
        ->and($css === false || $style > $css)->toBeTrue();
});

it('shares the nested menu tree by location', function () {
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('menus.header.0.label', 'Beranda')
        ->where('menus.header.1.label', 'Tentang Kami')
        ->where('menus.header.1.children.3.label', 'Program Madrasah')
        ->has('menus.header.1.children.3.children', 5)
        ->has('menus.footer', 6));
});

it('hides inactive menus and refreshes the cache when a menu changes', function () {
    $this->get('/'); // warm cache
    Menu::where('label', 'Berita')->first()->update(['is_active' => false]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('menus.header', fn ($items) => collect($items)->pluck('label')->doesntContain('Berita')));
});

it('reorders menus by sort', function () {
    Menu::where('label', 'EMIS 4.0')->first()->update(['sort' => 0]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('menus.header.0.label', 'EMIS 4.0'));
});

it('does not expose private settings', function () {
    Setting::create(['key' => 'secret_key', 'value' => 'rahasia', 'label' => 'x', 'is_public' => false]);

    $this->get('/')->assertInertia(fn (Assert $page) => $page->missing('site.secret_key'));
});
