<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Album;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Event;
use App\Models\LibraryCategory;
use App\Models\Magazine;
use App\Models\Post;
use App\Models\Program;
use App\Models\Service;
use App\Models\Staff;
use App\Models\StatsItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Real content from man2mojokerto.sch.id (WordPress REST API and pages, read 2026-12-04).
 * Posts and images live in database/seeders/data; nothing here is invented.
 */
class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $this->categories();
        $this->posts();
        $this->announcements();
        $this->achievements();
        $this->stats();
        $this->services();
        $this->programs();
        $this->staff();
        $this->events();
        $this->albums();
        $this->magazines();
        $this->library();
    }

    /** Copy a bundled image to the public disk and return its stored path. */
    protected function asset(string $relative, string $target): ?string
    {
        $source = database_path('seeders/data/images/'.$relative);
        if (! is_file($source)) {
            return null;
        }
        if (! Storage::disk('public')->exists($target)) {
            Storage::disk('public')->put($target, file_get_contents($source));
        }

        return $target;
    }

    protected function categories(): void
    {
        foreach ([['Berita', 'berita'], ['Prestasi', 'prestasi'], ['Pengumuman', 'pengumuman'], ['PPDB', 'ppdb'], ["Ma'had", 'mahad']] as $i => [$name, $slug]) {
            Category::firstOrCreate(['slug' => $slug], ['name' => $name, 'sort' => $i]);
        }
    }

    protected function posts(): void
    {
        $cats = Category::pluck('id', 'slug');
        $posts = json_decode(file_get_contents(database_path('seeders/data/posts.json')), true);

        foreach ($posts as $i => $p) {
            Post::updateOrCreate(['wp_id' => $p['wp_id']], [
                'category_id' => $cats[$p['category']] ?? null,
                'title' => $p['title'],
                'slug' => $p['slug'],
                'excerpt' => $p['excerpt'],
                'body' => clean($p['body']),
                'image' => $p['image'] ? $this->asset($p['image'], $p['image']) : null,
                'image_width' => $p['image_width'],
                'image_height' => $p['image_height'],
                'status' => 'published',
                'published_at' => $p['published_at'],
                // The newest school story leads the home page; admins change this from the panel.
                'is_featured' => $i === 1,
                'source_url' => $p['source_url'],
            ]);
        }
    }

    protected function announcements(): void
    {
        $agenda = Post::where('slug', 'like', 'man-2-mojokerto-rilis-agenda-akademik%')->first();

        Announcement::firstOrCreate(['title' => 'Agenda Akademik Tahun Ajaran 2026/2027 sudah terbit'], [
            'body' => 'Daftar kegiatan Semester Ganjil dan Genap, mulai dari asesmen, OSN, hingga TKA.',
            'url' => $agenda ? route('posts.show', $agenda->slug, false) : '/berita',
            'url_label' => 'Lihat agenda',
            'is_active' => true,
            'show_in_bar' => true,
        ]);
    }

    protected function achievements(): void
    {
        // Curated from the titles of official "prestasi" posts.
        $rows = [
            ['bima-wisnu-triatmaja', 'Rank 1 Kompetisi Matematika Eduversal', 'Bima Wisnu Triatmaja, XII A2', 'kabupaten'],
            ['najwa-adinda-ilmira', 'Finalis Nasional OSN Bidang Biologi', 'Najwa Adinda Ilmira', 'nasional'],
            ['pandu-satria-pandya', 'Peringkat 3 LDI Jawa Timur, melaju ke tingkat nasional', 'Pandu Satria Pandya', 'provinsi'],
            ['petik-prestasi-di-fls3n', 'Juara 2 Solo Guitar FLS3N Jawa Timur', 'Muhammad Nada Khoirul Anwar', 'provinsi'],
            ['zilfa-aunira-rahma', 'Medali Perak Kejurprov Gulat', 'Zilfa Aunira Rahma', 'provinsi'],
            ['gemilang-di-arena-anggar', 'Juara 1 Kejuaraan Anggar Kabupaten Mojokerto', 'Alifah Naura Yasmin', 'kabupaten'],
            ['lima-medali-emas-sekaligus', 'Lima medali emas Wushu Sanda, Piala Wali Kota Surabaya', 'Atlet Wushu Sanda MAN 2 Mojokerto', 'kota'],
            ['pmr-man-2-mojokerto-raih-juara-1-lomba-video-pendek', 'Juara 1 Lomba Video Pendek Tingkat Wira', 'PMR MAN 2 Mojokerto', null],
        ];

        foreach ($rows as $i => [$slug, $title, $holder, $level]) {
            $post = Post::where('slug', 'like', $slug.'%')->first();
            Achievement::firstOrCreate(['title' => $title, 'holder' => $holder], [
                'post_id' => $post?->id,
                'level' => $level,
                'year' => 2026,
                'image' => $post?->image,
                'sort' => $i,
            ]);
        }
    }

    protected function stats(): void
    {
        $agenda = Post::where('slug', 'like', 'man-2-mojokerto-rilis-agenda-akademik%')->first();

        $rows = [
            ['1948', 'Cikal bakal madrasah berdiri sebagai SGAI', 'Sejarah madrasah', '/profil#sejarah'],
            ['A', 'Akreditasi madrasah', 'Data institusi', '/halaman/profil-visi-misi'],
            ['214', 'Lulusan diterima PTN pada 2026', 'Berita Humas, 21 September 2026', $agenda ? route('posts.show', $agenda->slug, false) : null],
            ['1.500+', 'Siswa aktif dalam 44 rombel, tahun ajaran 2025/2026', 'Radar Mojokerto, 28 Juli 2025', 'https://radarmojokerto.jawapos.com/pendidikan/826354819/man-2-mojokerto-antar-225-siswa-lolos-ptn-luar-negeri-dan-sekolah-kedinasan'],
        ];
        foreach ($rows as $i => [$value, $label, $source, $url]) {
            StatsItem::firstOrCreate(['label' => $label], ['value' => $value, 'source_label' => $source, 'source_url' => $url, 'sort' => $i]);
        }
    }

    protected function services(): void
    {
        $utama = [
            ['PPDB / PMBM', 'Informasi dan pendaftaran murid baru secara daring.', 'https://pmbm2026m2mjkt.com/', 'register'],
            ["Ma'had Fazat", 'Asrama santri MAN 2 Mojokerto dan pendaftarannya.', '/mahad', 'home'],
            ['Taman Baca Digital', 'Dua belas kategori bacaan digital dari perpustakaan.', '/perpustakaan', 'book'],
            ['Pelayanan Publik', 'Standar layanan, persuratan, survei, dan pengaduan.', '/halaman/standar-pelayanan-publik', 'clipboard'],
            ['Zona Integritas', 'Komitmen layanan yang bersih dan akuntabel.', '/halaman/zona-integritas', 'shield'],
            ['Majalah FAST', 'Majalah digital karya siswa dan humas madrasah.', '/majalah', 'magazine'],
            ['EMIS 4.0', 'Pemutakhiran data siswa kelas X.', 'https://man2mojokerto.sch.id/pemutakhirandatakelasxman2mojokerto/', 'database'],
        ];
        foreach ($utama as $i => [$title, $desc, $url, $icon]) {
            Service::firstOrCreate(['group' => 'utama', 'title' => $title], ['description' => $desc, 'url' => $url, 'icon' => $icon, 'sort' => $i]);
        }

        $publik = [
            ['Standar Pelayanan Publik', 'Layanan', '/halaman/standar-pelayanan-publik'],
            ['Persuratan (SI-PINTAS)', 'Layanan', 'https://man2mojokerto.sch.id/persuratan/'],
            ['Survei Layanan Publik', 'Survei', 'https://man2mojokerto.sch.id/elementor-11228/'],
            ['Hasil Survei Pelayanan', 'Survei', 'https://man2mojokerto.sch.id/hasil-survei-pelayanan-man-2-mojokerto/'],
            ['Pengaduan (SP4N LAPOR!)', 'Dumas', 'https://lapor.go.id/'],
            ['Aduan Intern (WBS)', 'Dumas', 'https://man2mojokerto.sch.id/aduan-intern-wbs/'],
            ['Saran', 'Dumas', 'https://forms.gle/YBeZraPnSg2S9eY98'],
        ];
        foreach ($publik as $i => [$title, $tag, $url]) {
            Service::firstOrCreate(['group' => 'publik', 'title' => $title], ['tag' => $tag, 'url' => $url, 'sort' => $i]);
        }
    }

    protected function programs(): void
    {
        // Names come from the official site's menu. Descriptions were never published there, so they stay empty
        // (see DATA_YANG_DIBUTUHKAN.md); keywords only pick related news by title or summary.
        $unggulan = [
            ["Madrasah Berbasis Ma'had", 'book', "ma'had,asrama,tahfidz,pesantren"],
            ['Madrasah Plus Keterampilan', 'settings', 'keterampilan'],
            ['Madrasah Riset', 'search', 'riset,penelitian'],
            ['Madrasah Digital', 'globe', 'madrasah digital'],
            ['Madrasah Adiwiyata', 'leaf', 'adiwiyata,lingkungan hidup'],
        ];
        foreach ($unggulan as $i => [$title, $icon, $keywords]) {
            Program::updateOrCreate(['slug' => Str::slug($title)], ['type' => 'unggulan', 'title' => $title, 'icon' => $icon, 'keywords' => $keywords, 'sort' => $i]);
        }
        $bidang = [
            ['Bidang Kesiswaan', 'users', 'OSIM,ekstrakurikuler,pramuka,PMR,paskibra'],
            ['Bidang Sarana dan Prasarana', 'school', 'renovasi,pembangunan,sarana'],
            ['Bidang Kurikulum', 'clipboard', 'kurikulum,agenda akademik'],
            ['Bidang Humas', 'news', 'Media FAST,majalah'],
        ];
        foreach ($bidang as $i => [$title, $icon, $keywords]) {
            Program::updateOrCreate(['slug' => Str::slug($title)], ['type' => 'bidang', 'title' => $title, 'icon' => $icon, 'keywords' => $keywords, 'sort' => $i]);
        }
    }

    protected function staff(): void
    {
        // Only the head of school is named on the official site; the directory is filled from the admin panel.
        Staff::firstOrCreate(['name' => 'Drs. Rahmad Basuki, M.Pd.'], ['position' => 'Kepala Madrasah', 'type' => 'pimpinan', 'sort' => 0]);
    }

    protected function events(): void
    {
        // From the madrasah's event calendar (The Events Calendar API).
        $rows = [
            ['Try Out SNBT Madrasah ke-1', '2025-01-10 08:00', '2025-01-10 11:00', false],
            ['Intensifikasi SNBT Mapel Utama', '2025-01-13 00:00', '2025-01-24 23:59', true],
            ['Ujian Praktik Siswa Kelas XII', '2025-02-17 00:00', '2025-02-28 23:59', true],
            ['Try Out SNBT Madrasah ke-2', '2025-02-25 08:00', '2025-02-25 11:00', false],
            ['Libur Permulaan Puasa Ramadhan 1446 H', '2025-02-27 00:00', '2025-03-05 23:59', true],
            ['Pondok Ramadhan', '2025-03-06 00:00', '2025-03-25 23:59', true],
            ['Asesmen Madrasah TA 2024/2025', '2025-03-06 00:00', '2025-05-17 23:59', true],
            ['Libur Hari Raya Idul Fitri 1446 H', '2025-03-26 00:00', '2025-04-08 23:59', true],
            ['Pengumuman Kelulusan Kelas XII TA 2024/2025', '2025-05-06 00:00', '2025-05-06 23:59', true],
            ['Wisuda Purnawiyata Kelas XII TA 2024/2025', '2025-05-17 00:00', '2025-05-17 23:59', true],
        ];
        foreach ($rows as [$title, $start, $end, $allDay]) {
            Event::firstOrCreate(['title' => $title], ['starts_at' => $start, 'ends_at' => $end, 'all_day' => $allDay, 'location' => 'MAN 2 Mojokerto']);
        }
    }

    protected function albums(): void
    {
        $albums = [
            ['Gebyar HUT ke-81 RI', '2026-08-12', ['gebyar-hut-ke-81-ri-di-man-2-mojokerto', 'semarak-gebyar-hut-ke-81-ri', 'hut-ke-81-ri-man-2-mojokerto-kobarkan']],
            ['Maulid Nabi 1448 H', '2026-08-24', ['maulid-nabi-di-man-2-mojokerto', 'maulid-nabi-1448-h']],
            ['MATAMUDA 2026', '2026-07-13', ['resmi-dibuka-kepala-kankemenag', 'ikuti-pembukaan-matamuda', 'hari-pertama-sekolah']],
            ['Pramuka dan Kepanduan', '2026-08-14', ['hut-ke-65-pramuka', 'pramuka-man-2-mojokerto-kembali-berprestasi']],
        ];

        foreach ($albums as [$title, $date, $slugs]) {
            $album = Album::firstOrCreate(['slug' => Str::slug($title)], ['title' => $title, 'date' => $date]);
            foreach ($slugs as $i => $slug) {
                $post = Post::where('slug', 'like', $slug.'%')->first();
                if (! $post?->image) {
                    continue;
                }
                $album->photos()->firstOrCreate(['path' => $post->image], [
                    'caption' => $post->title,
                    'width' => $post->image_width,
                    'height' => $post->image_height,
                    'sort' => $i,
                ]);
                $album->cover ??= $post->image;
            }
            $album->save();
        }
    }

    protected function magazines(): void
    {
        $rows = [
            ['Majalah FAST Edisi 1', 'Edisi 1', 'https://pubhtml5.com/pxcq/kslh/Majalah_Digital_FAST_MAN_2_Mojokerto_%28edisi_1%29/84', null],
            ['Majalah FAST Edisi 2', 'Edisi 2, Juli 2025', 'https://online.pubhtml5.com/pxcq/zawn/', '2025-07-01'],
            ['Majalah FAST Edisi 3', 'Edisi 3, Desember 2025', 'https://online.pubhtml5.com/pxcq/hzfm/', '2025-12-01'],
            ['Majalah FAST Edisi 4', 'Edisi 4, 2026', 'https://online.pubhtml5.com/pxcq/ndgq/', '2026-07-01'],
        ];
        foreach ($rows as $i => [$title, $edition, $url, $date]) {
            $n = $i + 1;
            Magazine::firstOrCreate(['title' => $title], [
                'edition' => $edition,
                'url' => $url,
                'published_at' => $date,
                'cover' => $this->asset("magazines/fast-edisi-$n.webp", "magazines/fast-edisi-$n.webp"),
            ]);
        }
    }

    protected function library(): void
    {
        // Codes follow the Dewey Decimal classes the categories already map to.
        $rows = [
            ['Karya Umum', '000', 'https://drive.google.com/drive/folders/1x5oxNKjIt3ryRaJMPlBrBGfA5kR8u0DX'],
            ['Filsafat dan Psikologi', '100', 'https://drive.google.com/drive/folders/1DrwQT2WZdXoCdxQJfq-ktCEqm4QLH5Xv'],
            ['Agama', '200', 'https://drive.google.com/drive/folders/1N3VE4OnVTL5O2sWX1UW_yd4zFxPTR3cR'],
            ['Ilmu Sosial', '300', 'https://drive.google.com/drive/folders/15f6_T2H0jBWpxy-JHLpTmZAlsW1eixwT'],
            ['Bahasa', '400', 'https://drive.google.com/drive/folders/1RlnYRxW6Z0gJtyNipvUgYUC5k7xFYjrS'],
            ['Ilmu Murni/Ilmu Pasti', '500', 'https://drive.google.com/drive/folders/1gs6Rv_upC6RyRfyDDJMojKTSOeu_fwWi'],
            ['Ilmu-ilmu Terapan', '600', 'https://drive.google.com/drive/folders/12lAnNT9ZNDLXGXdzoM5ZDtDlP56zPZSe'],
            ['Kesenian dan Olahraga', '700', 'https://drive.google.com/drive/folders/1XzOT94UTXe0UrOW-UXAY8k-ulVQPtm3v'],
            ['Kesusasteraan', '800', 'https://drive.google.com/drive/folders/1s7sI9d6-BX1OF22xjEeVpulTy-g13Oib'],
            ['Geografi dan Sejarah Umum', '900', 'https://drive.google.com/drive/folders/10DzjMoH-iQt9ZdHrgPzYhJyiIpgSHLVZ'],
            ['Jurnal', null, 'https://drive.google.com/drive/folders/1ELmj_8IhgHhApfGaWOuoLhXpVFYYf6EV'],
            ['Buku Pelajaran', null, 'https://drive.google.com/drive/folders/1gFT7P6yIU-q2ygUdcjyPBQKC_fULdEy5'],
        ];
        foreach ($rows as $i => [$name, $code, $url]) {
            LibraryCategory::firstOrCreate(['slug' => Str::slug($name)], ['name' => $name, 'code' => $code, 'url' => $url, 'sort' => $i]);
        }
    }
}
