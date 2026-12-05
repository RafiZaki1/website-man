<?php

namespace App\Admin;

use App\Models\Achievement;
use App\Models\Alumnus;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Event;
use App\Models\LibraryCategory;
use App\Models\Magazine;
use App\Models\Menu;
use App\Models\Page;
use App\Models\Post;
use App\Models\Program;
use App\Models\Service;
use App\Models\Staff;
use App\Models\StatsItem;
use App\Support\Icons;

/**
 * Field definitions that drive the generic admin list and form screens, after the SMAN 1 Mojokerto panel.
 *
 * Field types: text, textarea, html, number, date, datetime, select, boolean, image, file, url, slug.
 * A "slug" field is filled from "title" when left empty and kept unique.
 * Column types: text, image, bool, date, datetime, badge.
 */
class Resources
{
    public static function all(): array
    {
        $levels = ['' => '(belum dicatat)', 'kota' => 'Kota', 'kabupaten' => 'Kabupaten', 'provinsi' => 'Provinsi', 'nasional' => 'Nasional', 'internasional' => 'Internasional'];
        $sort = ['type' => 'number', 'label' => 'Urutan tampil', 'rules' => 'required|integer|min:0|max:9999', 'default' => 0, 'hint' => 'Angka kecil tampil lebih dulu.'];
        $active = fn (string $on = 'Tampil', string $off = 'Disembunyikan') => ['type' => 'boolean', 'label' => 'Status', 'on' => $on, 'off' => $off, 'rules' => 'boolean', 'default' => true];

        return [
            'pengumuman' => [
                'model' => Announcement::class,
                'label' => 'Pengumuman',
                'singular' => 'pengumuman',
                'group' => 'Kelola Konten',
                'icon' => 'alert',
                'permission' => 'announcements.manage',
                'order' => [['sort', 'asc'], ['created_at', 'desc']],
                'search' => ['title', 'body'],
                'columns' => ['title' => 'Judul', 'show_in_bar' => ['Di pita atas', 'bool'], 'starts_at' => ['Mulai', 'datetime'], 'ends_at' => ['Berakhir', 'datetime'], 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Judul', 'rules' => 'required|string|max:255', 'span' => true],
                    'body' => ['type' => 'textarea', 'label' => 'Isi singkat', 'rules' => 'nullable|string|max:1000', 'span' => true],
                    'url' => ['type' => 'url', 'label' => 'Tautan (opsional)', 'rules' => 'nullable|string|max:500|regex:/^(https?:\/\/|\/)/i', 'hint' => 'Alamat lengkap (https://...) atau halaman situs (/berita/...).'],
                    'url_label' => ['type' => 'text', 'label' => 'Teks tautan', 'rules' => 'nullable|string|max:60', 'hint' => 'Contoh: Lihat agenda'],
                    'starts_at' => ['type' => 'datetime', 'label' => 'Mulai tayang', 'rules' => 'nullable|date', 'hint' => 'Kosong = langsung tayang.'],
                    'ends_at' => ['type' => 'datetime', 'label' => 'Berakhir', 'rules' => 'nullable|date|after_or_equal:starts_at', 'hint' => 'Kosong = tayang terus.'],
                    'show_in_bar' => ['type' => 'boolean', 'label' => 'Pita pengumuman di beranda', 'on' => 'Tampilkan di pita atas', 'off' => 'Hanya di daftar', 'rules' => 'boolean', 'default' => false],
                    'is_active' => $active('Aktif', 'Nonaktif'),
                    'sort' => $sort,
                ],
            ],
            'prestasi' => [
                'model' => Achievement::class,
                'label' => 'Prestasi',
                'singular' => 'prestasi',
                'group' => 'Kelola Konten',
                'icon' => 'trophy',
                'permission' => 'content.manage',
                'order' => [['sort', 'asc'], ['year', 'desc']],
                'search' => ['title', 'holder'],
                'columns' => ['image' => ['Foto', 'image'], 'title' => 'Prestasi', 'holder' => 'Siswa / tim', 'level' => ['Tingkat', 'badge'], 'year' => 'Tahun', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Prestasi', 'rules' => 'required|string|max:255', 'hint' => 'Contoh: Juara 1 Lomba Debat Bahasa Indonesia', 'span' => true],
                    'holder' => ['type' => 'text', 'label' => 'Nama siswa / tim', 'rules' => 'required|string|max:255'],
                    'level' => ['type' => 'select', 'label' => 'Tingkat', 'options' => $levels, 'rules' => 'nullable|string|max:30'],
                    'year' => ['type' => 'number', 'label' => 'Tahun', 'rules' => 'nullable|integer|between:1990,2100', 'default' => (int) date('Y')],
                    'post_id' => ['type' => 'select', 'label' => 'Berita terkait', 'options' => fn () => ['' => '(tidak ada)'] + Post::latest('published_at')->limit(300)->pluck('title', 'id')->all(), 'rules' => 'nullable|integer|exists:posts,id', 'hint' => 'Kartu prestasi di beranda mengarah ke berita ini.'],
                    'image' => ['type' => 'image', 'label' => 'Foto / poster', 'rules' => 'nullable', 'dir' => 'achievements'],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'agenda' => [
                'model' => Event::class,
                'label' => 'Agenda',
                'singular' => 'agenda',
                'group' => 'Kelola Konten',
                'icon' => 'calendar',
                'permission' => 'content.manage',
                'order' => [['starts_at', 'desc']],
                'search' => ['title', 'location'],
                'columns' => ['title' => 'Kegiatan', 'starts_at' => ['Mulai', 'datetime'], 'location' => 'Lokasi', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Nama kegiatan', 'rules' => 'required|string|max:255', 'span' => true],
                    'starts_at' => ['type' => 'datetime', 'label' => 'Mulai', 'rules' => 'required|date'],
                    'ends_at' => ['type' => 'datetime', 'label' => 'Selesai (opsional)', 'rules' => 'nullable|date|after_or_equal:starts_at'],
                    'all_day' => ['type' => 'boolean', 'label' => 'Sepanjang hari', 'on' => 'Ya, tanpa jam', 'off' => 'Ada jam', 'rules' => 'boolean', 'default' => false],
                    'location' => ['type' => 'text', 'label' => 'Lokasi', 'rules' => 'nullable|string|max:255', 'default' => 'MAN 2 Mojokerto'],
                    'description' => ['type' => 'textarea', 'label' => 'Keterangan', 'rules' => 'nullable|string|max:2000', 'span' => true],
                    'is_active' => $active(),
                ],
            ],
            'majalah' => [
                'model' => Magazine::class,
                'label' => 'Majalah',
                'singular' => 'majalah',
                'group' => 'Kelola Konten',
                'icon' => 'magazine',
                'permission' => 'gallery.manage',
                'order' => [['published_at', 'desc'], ['id', 'desc']],
                'search' => ['title', 'edition'],
                'columns' => ['cover' => ['Sampul', 'image'], 'title' => 'Judul', 'edition' => 'Edisi', 'published_at' => ['Terbit', 'date'], 'is_published' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Judul', 'rules' => 'required|string|max:255'],
                    'edition' => ['type' => 'text', 'label' => 'Edisi', 'rules' => 'nullable|string|max:120', 'hint' => 'Contoh: Edisi 4, 2026'],
                    'published_at' => ['type' => 'date', 'label' => 'Tanggal terbit', 'rules' => 'nullable|date'],
                    'url' => ['type' => 'url', 'label' => 'Tautan baca daring', 'rules' => 'nullable|url|max:500', 'hint' => 'Misalnya tautan Heyzine/Issuu. Kosong = memakai PDF.'],
                    'cover' => ['type' => 'image', 'label' => 'Sampul', 'rules' => 'nullable', 'dir' => 'magazines'],
                    'pdf' => ['type' => 'file', 'label' => 'Berkas PDF', 'rules' => 'nullable', 'dir' => 'magazines', 'accept' => 'pdf'],
                    'is_published' => $active('Terbit', 'Disembunyikan'),
                ],
            ],
            'halaman' => [
                'model' => Page::class,
                'label' => 'Halaman',
                'singular' => 'halaman',
                'group' => 'Profil & Halaman',
                'icon' => 'file',
                'permission' => 'pages.manage',
                'order' => [['title', 'asc']],
                'search' => ['title', 'slug'],
                'columns' => ['title' => 'Judul', 'slug' => 'Alamat', 'updated_at' => ['Diubah', 'datetime'], 'is_published' => ['Status', 'bool']],
                'view' => fn (Page $p) => route('pages.show', $p->slug, false),
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Judul', 'rules' => 'required|string|max:255'],
                    'slug' => ['type' => 'slug', 'label' => 'Alamat halaman', 'rules' => 'nullable|string|max:120|alpha_dash:ascii|unique:pages,slug,{id}', 'prefix' => '/halaman/', 'hint' => 'Kosong = dibuat dari judul. Sambutan, sejarah, dan profil-visi-misi dipakai di halaman Profil.'],
                    'summary' => ['type' => 'textarea', 'label' => 'Ringkasan', 'rules' => 'nullable|string|max:255', 'span' => true],
                    'body' => ['type' => 'html', 'label' => 'Isi halaman', 'rules' => 'nullable|string|max:200000', 'span' => true],
                    'image' => ['type' => 'image', 'label' => 'Gambar (opsional)', 'rules' => 'nullable', 'dir' => 'pages'],
                    'meta_description' => ['type' => 'textarea', 'label' => 'Deskripsi untuk mesin pencari', 'rules' => 'nullable|string|max:255', 'hint' => 'Maksimal 160 karakter disarankan.'],
                    'is_published' => $active('Terbit', 'Disembunyikan'),
                ],
            ],
            'guru' => [
                'model' => Staff::class,
                'label' => 'Guru & Tendik',
                'singular' => 'data guru',
                'group' => 'Profil & Halaman',
                'icon' => 'users',
                'permission' => 'content.manage',
                'order' => [['sort', 'asc'], ['name', 'asc']],
                'search' => ['name', 'position', 'subject'],
                'columns' => ['photo' => ['Foto', 'image'], 'name' => 'Nama', 'position' => 'Jabatan', 'subject' => 'Mapel', 'type' => ['Kelompok', 'badge'], 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'name' => ['type' => 'text', 'label' => 'Nama lengkap dan gelar', 'rules' => 'required|string|max:255'],
                    'position' => ['type' => 'text', 'label' => 'Jabatan', 'rules' => 'nullable|string|max:120', 'hint' => 'Contoh: Kepala Madrasah, Wakamad Kurikulum, Guru'],
                    'subject' => ['type' => 'text', 'label' => 'Mata pelajaran', 'rules' => 'nullable|string|max:120'],
                    'type' => ['type' => 'select', 'label' => 'Kelompok', 'options' => ['guru' => 'Guru', 'tendik' => 'Tenaga kependidikan', 'pimpinan' => 'Pimpinan'], 'rules' => 'required|in:guru,tendik,pimpinan', 'default' => 'guru'],
                    'photo' => ['type' => 'image', 'label' => 'Foto (potret)', 'rules' => 'nullable', 'dir' => 'staff', 'max' => 800],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'alumni' => [
                'model' => Alumnus::class,
                'label' => 'Alumni',
                'singular' => 'alumni',
                'group' => 'Profil & Halaman',
                'icon' => 'user',
                'permission' => 'content.manage',
                'order' => [['sort', 'asc'], ['graduation_year', 'desc']],
                'search' => ['name', 'current'],
                'columns' => ['photo' => ['Foto', 'image'], 'name' => 'Nama', 'graduation_year' => 'Lulus', 'current' => 'Sekarang', 'is_published' => ['Status', 'bool']],
                'fields' => [
                    'name' => ['type' => 'text', 'label' => 'Nama', 'rules' => 'required|string|max:255'],
                    'graduation_year' => ['type' => 'number', 'label' => 'Tahun lulus', 'rules' => 'nullable|integer|between:1950,2100'],
                    'current' => ['type' => 'text', 'label' => 'Kegiatan sekarang', 'rules' => 'nullable|string|max:255', 'hint' => 'Contoh: Mahasiswa Kedokteran Universitas Airlangga', 'span' => true],
                    'quote' => ['type' => 'textarea', 'label' => 'Kesan / kutipan', 'rules' => 'nullable|string|max:1000', 'span' => true],
                    'photo' => ['type' => 'image', 'label' => 'Foto', 'rules' => 'nullable', 'dir' => 'alumni', 'max' => 800],
                    'is_published' => $active(),
                    'sort' => $sort,
                ],
            ],
            'program' => [
                'model' => Program::class,
                'label' => 'Program',
                'singular' => 'program',
                'group' => 'Profil & Halaman',
                'icon' => 'grid',
                'permission' => 'content.manage',
                'order' => [['type', 'desc'], ['sort', 'asc']],
                'search' => ['title'],
                'columns' => ['title' => 'Program', 'type' => ['Jenis', 'badge'], 'sort' => 'Urutan', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Nama program', 'rules' => 'required|string|max:255'],
                    'slug' => ['type' => 'slug', 'label' => 'Alamat', 'rules' => 'nullable|string|max:120|alpha_dash:ascii|unique:programs,slug,{id}', 'prefix' => '/program/', 'hint' => 'Kosong = dibuat dari nama.'],
                    'type' => ['type' => 'select', 'label' => 'Jenis', 'options' => ['unggulan' => 'Program unggulan', 'bidang' => 'Bidang'], 'rules' => 'required|in:unggulan,bidang', 'default' => 'unggulan'],
                    'url' => ['type' => 'url', 'label' => 'Tautan (opsional)', 'rules' => 'nullable|string|max:500|regex:/^(https?:\/\/|\/)/i'],
                    'description' => ['type' => 'textarea', 'label' => 'Ringkasan (1-2 kalimat)', 'rules' => 'nullable|string|max:400', 'span' => true],
                    'body' => ['type' => 'html', 'label' => 'Deskripsi lengkap', 'rules' => 'nullable|string|max:60000', 'hint' => 'Tampil di halaman /program/alamat. Halaman itu muncul bila deskripsi ini terisi atau ada berita terkait.'],
                    'icon' => ['type' => 'select', 'label' => 'Ikon', 'options' => ['book' => 'Buku', 'settings' => 'Keterampilan', 'search' => 'Riset', 'globe' => 'Digital', 'leaf' => 'Lingkungan', 'users' => 'Siswa', 'school' => 'Gedung', 'clipboard' => 'Kurikulum', 'news' => 'Berita', 'star' => 'Bintang', 'grid' => 'Umum'], 'rules' => 'nullable|string|max:40', 'default' => 'grid'],
                    'image' => ['type' => 'image', 'label' => 'Gambar', 'rules' => 'nullable', 'dir' => 'programs'],
                    'keywords' => ['type' => 'text', 'label' => 'Kata kunci berita terkait', 'rules' => 'nullable|string|max:255', 'hint' => 'Pisahkan dengan koma. Berita yang judul atau ringkasannya memuat kata ini tampil sebagai "Berita terkait".'],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'layanan' => [
                'model' => Service::class,
                'label' => 'Layanan',
                'singular' => 'layanan',
                'group' => 'Profil & Halaman',
                'icon' => 'clipboard',
                'permission' => 'content.manage',
                'order' => [['group', 'desc'], ['sort', 'asc']],
                'search' => ['title', 'tag'],
                'columns' => ['title' => 'Layanan', 'group' => ['Kelompok', 'badge'], 'tag' => 'Tag', 'url' => 'Tautan', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'title' => ['type' => 'text', 'label' => 'Nama layanan', 'rules' => 'required|string|max:255'],
                    'group' => ['type' => 'select', 'label' => 'Kelompok', 'options' => ['utama' => 'Layanan utama (beranda)', 'publik' => 'Pelayanan publik (panel Zona Integritas)'], 'rules' => 'required|in:utama,publik', 'default' => 'utama'],
                    'description' => ['type' => 'text', 'label' => 'Keterangan singkat', 'rules' => 'nullable|string|max:255', 'span' => true],
                    'url' => ['type' => 'url', 'label' => 'Tautan', 'rules' => 'nullable|string|max:500|regex:/^(https?:\/\/|\/)/i'],
                    'tag' => ['type' => 'text', 'label' => 'Tag (pelayanan publik)', 'rules' => 'nullable|string|max:60', 'hint' => 'Mengelompokkan di panel ZI, misalnya Layanan, Survei, Dumas.'],
                    'icon' => ['type' => 'select', 'label' => 'Ikon', 'options' => ['' => '(tanpa ikon)'] + Icons::SERVICE, 'rules' => 'nullable|string|max:30'],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'statistik' => [
                'model' => StatsItem::class,
                'label' => 'Angka beranda',
                'singular' => 'angka',
                'group' => 'Profil & Halaman',
                'icon' => 'trending',
                'permission' => 'home.manage',
                'order' => [['sort', 'asc']],
                'search' => ['label', 'value'],
                'columns' => ['value' => 'Angka', 'label' => 'Keterangan', 'source_label' => 'Sumber', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'value' => ['type' => 'text', 'label' => 'Angka', 'rules' => 'required|string|max:40', 'hint' => 'Contoh: 1.500+, 214, A'],
                    'label' => ['type' => 'text', 'label' => 'Keterangan', 'rules' => 'required|string|max:255'],
                    'source_label' => ['type' => 'text', 'label' => 'Nama sumber', 'rules' => 'required|string|max:255', 'hint' => 'Angka tanpa sumber tidak ditampilkan. Contoh: Radar Mojokerto, 28 Juli 2025'],
                    'source_url' => ['type' => 'url', 'label' => 'Tautan sumber', 'rules' => 'nullable|string|max:500|regex:/^(https?:\/\/|\/)/i'],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'menu' => [
                'model' => Menu::class,
                'label' => 'Menu navigasi',
                'singular' => 'item menu',
                'group' => 'Sistem',
                'icon' => 'menu',
                'permission' => 'menus.manage',
                'order' => [['location', 'asc'], ['parent_id', 'asc'], ['sort', 'asc']],
                'search' => ['label', 'url'],
                'with' => ['parent:id,label'],
                'columns' => ['label' => 'Label', 'location' => ['Lokasi', 'badge'], 'parent.label' => 'Induk', 'url' => 'Tautan', 'sort' => 'Urutan', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'label' => ['type' => 'text', 'label' => 'Label', 'rules' => 'required|string|max:60'],
                    'location' => ['type' => 'select', 'label' => 'Lokasi', 'options' => ['header' => 'Menu utama (header)', 'topbar' => 'Bar atas', 'footer' => 'Footer'], 'rules' => 'required|in:header,topbar,footer', 'default' => 'header'],
                    'parent_id' => ['type' => 'select', 'label' => 'Induk (untuk submenu)', 'options' => fn () => ['' => '(menu tingkat atas)'] + Menu::whereNull('parent_id')->orderBy('location')->orderBy('sort')->get()
                        ->mapWithKeys(fn (Menu $m) => [$m->id => $m->label.' ('.$m->location.')'])->all(), 'rules' => 'nullable|integer|exists:menus,id|not_in:{id}'],
                    'url' => ['type' => 'url', 'label' => 'Tautan', 'rules' => 'nullable|string|max:500|regex:/^(https?:\/\/|\/|#)/i', 'hint' => 'Halaman situs (/berita) atau alamat lengkap. Kosong untuk induk yang hanya membuka submenu.'],
                    'new_tab' => ['type' => 'boolean', 'label' => 'Buka di tab baru', 'on' => 'Ya', 'off' => 'Tidak', 'rules' => 'boolean', 'default' => false],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
            'kategori' => [
                'model' => Category::class,
                'label' => 'Kategori berita',
                'singular' => 'kategori',
                'group' => 'Kelola Konten',
                'icon' => 'grid',
                'permission' => 'posts.manage',
                'order' => [['sort', 'asc']],
                'search' => ['name'],
                'columns' => ['name' => 'Nama', 'slug' => 'Alamat', 'posts_count' => 'Jumlah berita', 'sort' => 'Urutan'],
                'with_count' => ['posts'],
                'nav' => false,
                'fields' => [
                    'name' => ['type' => 'text', 'label' => 'Nama', 'rules' => 'required|string|max:60'],
                    'slug' => ['type' => 'slug', 'label' => 'Alamat', 'from' => 'name', 'rules' => 'nullable|string|max:60|alpha_dash:ascii|unique:categories,slug,{id}', 'prefix' => '/berita?kategori='],
                    'sort' => $sort,
                ],
            ],
            'perpustakaan' => [
                'model' => LibraryCategory::class,
                'label' => 'Taman Baca Digital',
                'singular' => 'kategori bacaan',
                'group' => 'Profil & Halaman',
                'icon' => 'book',
                'permission' => 'content.manage',
                'order' => [['sort', 'asc']],
                'search' => ['name', 'code'],
                'columns' => ['code' => 'Kode', 'name' => 'Kategori', 'url' => 'Tautan', 'is_active' => ['Status', 'bool']],
                'fields' => [
                    'name' => ['type' => 'text', 'label' => 'Nama kategori', 'rules' => 'required|string|max:255'],
                    'slug' => ['type' => 'slug', 'label' => 'Penanda', 'from' => 'name', 'rules' => 'nullable|string|max:120|alpha_dash:ascii|unique:library_categories,slug,{id}'],
                    'code' => ['type' => 'text', 'label' => 'Kode Dewey', 'rules' => 'nullable|string|max:10', 'hint' => 'Contoh: 000, 500'],
                    'url' => ['type' => 'url', 'label' => 'Tautan koleksi', 'rules' => 'nullable|url|max:500'],
                    'description' => ['type' => 'text', 'label' => 'Keterangan', 'rules' => 'nullable|string|max:255', 'span' => true],
                    'is_active' => $active(),
                    'sort' => $sort,
                ],
            ],
        ];
    }

    public static function get(string $key): array
    {
        $def = static::all()[$key] ?? abort(404);

        return $def + ['key' => $key, 'creatable' => true, 'nav' => true, 'with_count' => []];
    }
}
