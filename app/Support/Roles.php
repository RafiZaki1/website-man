<?php

namespace App\Support;

/**
 * Single source of truth for roles and the permissions each one holds.
 */
class Roles
{
    public const ADMIN = 'admin';

    public const HUMAS = 'humas';

    public const GURU = 'guru';

    /** @var array<string, string> */
    public const PERMISSIONS = [
        'settings.manage' => 'Pengaturan situs dan tema',
        'menus.manage' => 'Menu navigasi',
        'home.manage' => 'Section beranda',
        'pages.manage' => 'Halaman statis',
        'posts.manage' => 'Berita',
        'announcements.manage' => 'Pengumuman',
        'gallery.manage' => 'Galeri',
        'content.manage' => 'Konten lain (prestasi, guru, alumni, layanan, dll.)',
        'complaints.manage' => 'Pengaduan dan saran masuk',
        'users.manage' => 'Pengguna dan peran',
        'profile.own' => 'Profil guru sendiri',
    ];

    /** @return array<string, array<int, string>> */
    public static function matrix(): array
    {
        return [
            self::ADMIN => array_keys(self::PERMISSIONS),
            self::HUMAS => ['posts.manage', 'announcements.manage', 'gallery.manage'],
            self::GURU => ['profile.own'],
        ];
    }
}
