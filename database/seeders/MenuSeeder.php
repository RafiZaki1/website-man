<?php

namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Seeder;

/**
 * Initial navigation, following the menu of man2mojokerto.sch.id.
 * Internal paths point at pages built in later stages; external links open in a new tab.
 */
class MenuSeeder extends Seeder
{
    public function run(): void
    {
        if (Menu::exists()) {
            return;
        }

        $header = [
            ['Beranda', '/'],
            ['Tentang Kami', null, [
                ['Sambutan Kepala Madrasah', '/profil#sambutan'],
                ['Sejarah', '/profil#sejarah'],
                ['Profil, Visi & Misi', '/halaman/profil-visi-misi'],
                ['Program Madrasah', '/program', [
                    ['Program Unggulan', '/program#unggulan'],
                    ['Bidang Kesiswaan', '/program#bidang-kesiswaan'],
                    ['Bidang Sarana dan Prasarana', '/program#bidang-sarana-dan-prasarana'],
                    ['Bidang Kurikulum', '/program#bidang-kurikulum'],
                    ['Bidang Humas', '/program#bidang-humas'],
                ]],
                ['Guru & Tendik', '/guru'],
                ['Alumni', '/alumni'],
            ]],
            ['Berita', '/berita'],
            ['Prestasi', '/prestasi'],
            ['Zona Integritas', '/halaman/zona-integritas'],
            ['Pelayanan', null, [
                ['Standar Pelayanan Publik', '/halaman/standar-pelayanan-publik'],
                ['Persuratan', 'https://man2mojokerto.sch.id/persuratan/', [], true],
                ['Survei Layanan Publik', 'https://man2mojokerto.sch.id/elementor-11228/', [], true],
                ['Hasil Survei Pelayanan', 'https://man2mojokerto.sch.id/hasil-survei-pelayanan-man-2-mojokerto/', [], true],
                ['Dumas', null, [
                    ['Pengaduan (SP4N LAPOR!)', 'https://lapor.go.id/', [], true],
                    ['Aduan Intern (WBS)', 'https://man2mojokerto.sch.id/aduan-intern-wbs/', [], true],
                    ['Saran', 'https://forms.gle/YBeZraPnSg2S9eY98', [], true],
                ]],
            ]],
            ['PPDB', null, [
                ['Berita PPDB', '/berita?kategori=ppdb'],
                ['Pendaftaran PPDB', 'https://pmbm2026m2mjkt.com/', [], true],
            ]],
            ["Ma'had/Asrama", null, [
                ["Tentang Ma'had Fazat", '/mahad'],
                ["Berita Ma'had", '/berita?kategori=mahad'],
                ["Galeri Ma'had", '/galeri'],
                ["Pendaftaran Ma'had/Asrama", 'https://tinyurl.com/PENDAFTARANASRAMAMAN2MOJOKERTO', [], true],
            ]],
            ['Galeri', '/galeri'],
            ['Majalah', '/majalah'],
            ['Perpustakaan', null, [
                ['Tentang Perpustakaan', '/halaman/tentang-perpustakaan'],
                ['Taman Baca Digital', '/perpustakaan'],
            ]],
            ['EMIS 4.0', 'https://man2mojokerto.sch.id/pemutakhirandatakelasxman2mojokerto/', [], true],
        ];

        $footer = [
            ['Kementerian Agama RI', 'https://kemenag.go.id/', [], true],
            ['Kementerian Agama Jawa Timur', 'https://jatim.kemenag.go.id/', [], true],
            ['Kementerian Agama Kabupaten Mojokerto', 'https://mojokerto.kemenag.go.id/', [], true],
            ["Ma'had Fazat", '/mahad'],
            ['YouTube MAN 2 Mojokerto', 'https://www.youtube.com/c/Man2Mojokerto/featured', [], true],
            ['PPDB MAN 2 Mojokerto', 'https://ppdb.man2mojokerto.sch.id/', [], true],
        ];

        $topbar = [
            ['Pengaduan', 'https://lapor.go.id/', [], true],
            ['Survei Layanan', 'https://man2mojokerto.sch.id/elementor-11228/', [], true],
        ];

        $this->insert($header, 'header');
        $this->insert($footer, 'footer');
        $this->insert($topbar, 'topbar');
    }

    /** @param array<int, array> $items */
    protected function insert(array $items, string $location, ?int $parentId = null): void
    {
        foreach ($items as $i => $item) {
            $menu = Menu::create([
                'parent_id' => $parentId,
                'label' => $item[0],
                'url' => $item[1],
                'sort' => $i + 1,
                'location' => $location,
                'new_tab' => $item[3] ?? false,
            ]);

            if (! empty($item[2])) {
                $this->insert($item[2], $location, $menu->id);
            }
        }
    }
}
