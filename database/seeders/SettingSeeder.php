<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Initial values. Facts come from man2mojokerto.sch.id (read 2026-12-04);
 * anything not found there is a [placeholder] for the admin to fill in.
 */
class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $groups = [
            'identitas' => [
                ['site_name', 'MAN 2 Mojokerto', 'text', 'Nama situs (singkat)'],
                ['site_full_name', 'Madrasah Aliyah Negeri 2 Mojokerto', 'text', 'Nama lengkap madrasah'],
                ['site_parent', 'Kemenag Kab. Mojokerto', 'text', 'Instansi induk', 'Tampil di atas nama madrasah pada logo situs, seperti pada kop resmi.'],
                ['site_tagline', 'Islami, Terampil, Riset, Cerdas, Digital dan Berwawasan Global', 'text', 'Tagline'],
                ['logo', $this->bundledLogo(), 'image', 'Logo', 'PNG, WebP atau SVG. Kosong = nama situs ditampilkan sebagai teks.'],
                ['favicon', null, 'image', 'Favicon', 'PNG/ICO/SVG persegi, minimal 64x64.'],
                ['npsn', '60728127', 'text', 'NPSN'],
                ['nss', '131135160001', 'text', 'NSS'],
                ['accreditation', 'A', 'text', 'Akreditasi'],
            ],
            'tema' => [
                ['theme_primary', '#0B5D4B', 'color', 'Warna utama (primary)', 'Dipakai bar menu, tombol, judul. Turunan warna dihitung otomatis.'],
                ['theme_accent', '#E3B94F', 'color', 'Warna aksen', 'Dipakai sorotan dan tombol sekunder.'],
            ],
            'kontak' => [
                ['address', 'Jl. R.A. Basuni No. 306 Sooko, Mojokerto, Jawa Timur 61361', 'textarea', 'Alamat'],
                ['phone', '0321322468', 'tel', 'Telepon'],
                ['whatsapp', '6282335311048', 'tel', 'Nomor WhatsApp (format 62...)', 'Dipakai tombol hotline dan arahan chatbot.'],
                ['email', 'humasman2mojokerto@gmail.com', 'email', 'Email humas'],
                ['email_official', 'man2mojokerto@kemenag.id', 'email', 'Email resmi'],
                ['contact_person', 'Humas MAN 2 Mojokerto', 'text', 'Narahubung'],
                ['maps_url', null, 'url', 'Tautan Google Maps'],
                ['social_instagram', 'https://www.instagram.com/man2mojokerto/', 'url', 'Instagram'],
                ['social_facebook', 'https://m.facebook.com/humasman2mojokerto/', 'url', 'Facebook'],
                ['social_youtube', 'https://www.youtube.com/channel/UCkjCpqT6uo9OatTFRmDoo6Q', 'url', 'YouTube'],
                ['social_x', 'https://x.com/man2_mjk', 'url', 'X (Twitter)'],
                ['social_tiktok', null, 'url', 'TikTok'],
            ],
            'header' => [
                ['topbar_text', 'NPSN 60728127 · Terakreditasi A', 'text', 'Teks topbar'],
                ['header_cta_label', 'Daftar PPDB', 'text', 'Label tombol header'],
                ['header_cta_url', 'https://pmbm2026m2mjkt.com/', 'url', 'Tautan tombol header'],
                ['search_placeholder', 'Cari berita, layanan, informasi', 'text', 'Placeholder kolom cari'],
                ['search_label', 'Cari', 'text', 'Label tombol cari'],
                ['menu_toggle_label', 'Menu', 'text', 'Label tombol menu (ponsel)'],
                ['skip_link_label', 'Lewati ke konten utama', 'text', 'Label tautan lewati navigasi'],
                ['nav_label', 'Navigasi utama', 'text', 'Label aksesibilitas menu utama'],
                ['menu_close_label', 'Tutup menu', 'text', 'Label tombol tutup menu (ponsel)'],
            ],
            'footer' => [
                ['footer_about', 'Madrasah Aliyah Negeri 2 Mojokerto. Visi: terwujudnya madrasah yang Islami, terampil, riset, cerdas dan berwawasan global.', 'textarea', 'Deskripsi footer'],
                ['footer_contact_title', 'Kontak', 'text', 'Judul kolom kontak'],
                ['footer_links_title', 'Link Terkait', 'text', 'Judul kolom link terkait'],
                ['footer_social_title', 'Media Sosial', 'text', 'Judul kolom media sosial'],
                ['footer_copyright', '© {year} Madrasah Aliyah Negeri 2 Mojokerto', 'text', 'Teks hak cipta', '{year} diganti tahun berjalan.'],
            ],
            'seo' => [
                ['meta_title_suffix', 'MAN 2 Mojokerto', 'text', 'Akhiran judul halaman'],
                ['meta_description', 'Situs resmi Madrasah Aliyah Negeri 2 Mojokerto: berita, layanan publik, PPDB, dan informasi madrasah.', 'textarea', 'Meta description', 'Maksimal sekitar 160 karakter.'],
                ['og_image', null, 'image', 'Gambar OpenGraph default', '1200x630.'],
            ],
            'beranda' => [
                ['hero_image', null, 'image', 'Foto banner beranda', 'Foto gedung atau kegiatan madrasah, mendatar (misal 1600x700). Kosong = banner hijau polos.'],
                ['head_photo', null, 'image', 'Foto kepala madrasah', 'Foto potret untuk kartu sambutan di beranda. Kosong = logo madrasah.'],
                ['home_intro_title', 'Selamat Datang di MAN 2 Mojokerto', 'text', 'Judul sementara beranda', 'Dipakai sampai section beranda dinamis aktif (Tahap 3).'],
                ['home_intro_text', 'Terwujudnya madrasah yang Islami, terampil, riset, cerdas dan berwawasan global.', 'textarea', 'Teks sementara beranda'],
            ],
        ];

        foreach ($groups as $group => $rows) {
            foreach ($rows as $i => $row) {
                [$key, $value, $type, $label] = $row;
                Setting::firstOrCreate(['key' => $key], [
                    'value' => $value,
                    'type' => $type,
                    'group' => $group,
                    'label' => $label,
                    'help' => $row[4] ?? null,
                    'sort' => $i,
                    'is_public' => true,
                ]);
            }
        }
    }

    /** Official logo (downloaded from man2mojokerto.sch.id) copied to the public disk. */
    protected function bundledLogo(): ?string
    {
        $source = database_path('seeders/data/images/logo-man2-mojokerto.png');
        if (! is_file($source)) {
            return null;
        }
        Storage::disk('public')->put('settings/logo-man2-mojokerto.png', file_get_contents($source));

        return 'settings/logo-man2-mojokerto.png';
    }
}
