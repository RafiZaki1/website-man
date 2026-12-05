<?php

namespace Database\Seeders;

use App\Models\HomeSection;
use Illuminate\Database\Seeder;

/**
 * Home page sections: order, visibility and copy are editable by the admin.
 */
class HomeSectionSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            ['announcement', null, null, []],
            ['hero', 'Lingkungan belajar yang berprestasi dan islami.', 'Madrasah Aliyah Negeri di Sooko, Mojokerto, dengan visi madrasah yang Islami, terampil, riset, cerdas, dan berwawasan global.', [
                'kicker' => 'Madrasah Aliyah Negeri 2 Mojokerto, terakreditasi A',
                'primary_label' => 'Daftar PPDB', 'primary_url' => 'https://pmbm2026m2mjkt.com/',
                'secondary_label' => 'Baca kabar madrasah', 'secondary_url' => '/berita',
                // The front of the main building, then a photo cut from a Humas poster (Gebyar HUT ke-81 RI, Agustus 2026).
                'photos' => [
                    ['src' => 'settings/hero-gedung-madrasah.webp', 'alt' => 'Gedung utama MAN 2 Mojokerto dengan papan nama madrasah dan tiang bendera Merah Putih', 'caption' => 'Gedung MAN 2 Mojokerto'],
                    ['src' => 'settings/hero-halaman-madrasah.webp', 'alt' => 'Siswa bermain bola di halaman MAN 2 Mojokerto saat Gebyar HUT ke-81 RI', 'caption' => 'Halaman madrasah'],
                ],
            ]],
            ['services', 'Akses cepat', 'Layanan yang paling sering dicari siswa, orang tua, dan masyarakat.', []],
            ['news', 'Kabar Madrasah', 'Liputan Humas tentang kegiatan, prestasi, dan layanan di MAN 2 Mojokerto.', [
                'limit' => 10, 'latest_label' => 'Terbaru', 'all_label' => 'Semua', 'more_label' => 'Buka arsip berita', 'more_url' => '/berita',
            ]],
            ['stats', null, null, []],
            ['profile', 'Sambutan Kepala Madrasah', null, [
                'quote' => 'Harapannya, MAN 2 Mojokerto mampu melahirkan lulusan yang memiliki karakter kuat, kompetensi intelektual yang tinggi, dan tidak hanya sukses di dunia tetapi juga meraih keberhasilan di akhirat.',
                'name' => 'Drs. Rahmad Basuki, M.Pd.', 'role' => 'Kepala MAN 2 Mojokerto',
                'link_label' => 'Baca sambutan lengkap', 'link_url' => '/profil#sambutan',
                'history_title' => 'Perjalanan sejak 1948', 'history_link_label' => 'Baca sejarah lengkap', 'history_link_url' => '/profil#sejarah',
                'timeline' => [
                    ['year' => '1948', 'text' => 'SGHI dan SGAI didirikan pada 16 Mei 1948, cikal bakal madrasah.'],
                    ['year' => '1951', 'text' => 'SGAI menjadi Pendidikan Guru Agama (PGA) 5 tahun.'],
                    ['year' => '1959', 'text' => 'PGAP dan PGAA dilebur menjadi PGAN 6 Tahun Mojokerto.'],
                    ['year' => '1978', 'text' => 'PGAN dipecah menjadi MTsN Mojokerto dan PGAN Mojokerto.'],
                    ['year' => '1992', 'text' => 'PGAN Mojokerto beralih fungsi menjadi MAN Mojokerto.'],
                    ['year' => '2017', 'text' => 'Berganti nama menjadi MAN 2 Mojokerto.'],
                ],
            ]],
            ['achievements', 'Prestasi siswa', 'Capaian terbaru siswa di bidang akademik, seni, dan olahraga.', [
                'limit' => 8, 'more_label' => 'Semua kabar prestasi', 'more_url' => '/berita?kategori=prestasi',
            ]],
            ['programs', 'Program Madrasah', 'Lima program unggulan dan empat bidang yang menggerakkan kegiatan madrasah.', [
                'unggulan_title' => 'Program unggulan', 'bidang_title' => 'Bidang',
            ]],
            ['integrity', 'Zona Integritas', 'Komitmen MAN 2 Mojokerto untuk layanan yang bersih, transparan, dan akuntabel.', [
                'cta_label' => 'Tentang Zona Integritas', 'cta_url' => '/halaman/zona-integritas', 'services_title' => 'Pelayanan publik',
            ]],
            ['mahad', "Ma'had Fazat", "Asrama santri bagi siswa MAN 2 Mojokerto, bagian dari program Madrasah Berbasis Ma'had.", [
                'primary_label' => "Pendaftaran Ma'had/Asrama", 'primary_url' => 'https://tinyurl.com/PENDAFTARANASRAMAMAN2MOJOKERTO',
                'secondary_label' => "Tentang Ma'had Fazat", 'secondary_url' => '/mahad',
            ]],
            ['gallery', 'Galeri kegiatan', null, [
                'limit' => 4, 'more_label' => 'Semua album', 'more_url' => '/galeri',
                'magazine_title' => 'Majalah FAST', 'magazine_more_label' => 'Rak majalah', 'magazine_more_url' => '/majalah',
            ]],
            ['library', 'Taman Baca Digital', 'Bacaan digital perpustakaan MAN 2 Mojokerto, disusun menurut klasifikasi Dewey.', [
                'search_label' => 'Cari kategori bacaan', 'empty_text' => 'Tidak ada kategori yang cocok.',
                'about_label' => 'Tentang perpustakaan', 'about_url' => '/halaman/tentang-perpustakaan',
            ]],
            ['alumni', 'Jejak alumni', null, ['more_label' => 'Cerita alumni', 'more_url' => '/alumni']],
            ['agenda', 'Agenda madrasah', null, [
                'empty_text' => 'Belum ada agenda terjadwal.', 'past_label' => 'Agenda yang sudah berlangsung',
                'contact_title' => 'Ada pertanyaan?', 'contact_text' => 'Humas MAN 2 Mojokerto melayani pertanyaan lewat WhatsApp.', 'contact_label' => 'Chat WhatsApp humas',
            ]],
        ];

        foreach ($sections as $i => [$key, $title, $subtitle, $config]) {
            HomeSection::firstOrCreate(['key' => $key], ['title' => $title, 'subtitle' => $subtitle, 'sort' => $i, 'config' => $config]);
        }
    }
}
