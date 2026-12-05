<?php

namespace App\Admin;

use App\Models\User;

/**
 * Sidebar groups for the admin panel, filtered by what the signed-in user may manage.
 * Grouping follows the SMAN 1 Mojokerto panel; links point only at screens that exist.
 */
class AdminNav
{
    public static function for(User $user): array
    {
        $resource = fn (string $key) => ($d = Resources::get($key)) && ($d['nav'] ?? true) && $user->can($d['permission'])
            ? ['label' => $d['label'], 'icon' => $d['icon'], 'href' => route('admin.resource.index', $key, false), 'match' => '/admin/kelola/'.$key]
            : null;
        $named = fn (string $label, string $icon, string $route, string $permission, string $prefix) => $user->can($permission)
            ? ['label' => $label, 'icon' => $icon, 'href' => route($route, [], false), 'match' => $prefix]
            : null;

        $groups = [
            'Menu Utama' => [
                ['label' => 'Dashboard', 'icon' => 'grid', 'href' => route('admin.dashboard', [], false), 'match' => '/admin', 'exact' => true],
            ],
            'Kelola Konten' => [
                $named('Berita', 'news', 'admin.posts.index', 'posts.manage', '/admin/berita'),
                $resource('pengumuman'),
                $resource('prestasi'),
                $resource('agenda'),
                $named('Galeri', 'image', 'admin.albums.index', 'gallery.manage', '/admin/galeri'),
                $resource('majalah'),
            ],
            'Profil & Halaman' => [
                $resource('halaman'),
                $resource('guru'),
                $resource('alumni'),
                $resource('program'),
                $resource('layanan'),
                $resource('perpustakaan'),
                $resource('statistik'),
            ],
            'Sistem' => [
                $resource('menu'),
                $named('Pengaturan Madrasah', 'sliders', 'admin.settings.index', 'settings.manage', '/admin/pengaturan'),
                ['label' => 'Akun & Kata Sandi', 'icon' => 'key', 'href' => route('profile.edit', [], false), 'match' => '/profile'],
                ['label' => 'Lihat Website', 'icon' => 'external', 'href' => '/', 'external' => true],
            ],
        ];

        return collect($groups)
            ->map(fn ($items, $group) => ['group' => $group, 'items' => array_values(array_filter($items))])
            ->filter(fn ($g) => $g['items'])
            ->values()
            ->all();
    }
}
