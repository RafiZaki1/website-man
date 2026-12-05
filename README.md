# Website MAN 2 Mojokerto

Redesign situs resmi Madrasah Aliyah Negeri 2 Mojokerto (man2mojokerto.sch.id). Semua teks, menu, warna, dan gambar diatur dari panel admin; komponen frontend tidak menyimpan konten.

## Stack

| Bagian | Versi |
|---|---|
| PHP | 8.5 (minimal 8.3) |
| Laravel | 13 |
| Bridge | inertiajs/inertia-laravel 2, tightenco/ziggy 2 |
| Frontend | React 18 + TypeScript, Tailwind CSS 3 (PostCSS) |
| Build | Vite 8 |
| Auth & peran | Laravel Breeze (Inertia React), spatie/laravel-permission 8 |
| Gambar | intervention/image 4 (konversi WebP, driver GD) |
| Test | Pest |
| Database | MySQL 8 / MariaDB 10.6+ |

Spesifikasi awal meminta Laravel 8.5 + Laravel Mix. Pemilik proyek memilih Laravel 13 + PHP 8.5, jadi build memakai Vite (bawaan Laravel 13) dan paket memakai versi yang mendukung Laravel 13. Laravel 13 masih menerima patch keamanan, sehingga jalur upgrade dari Laravel 8 tidak diperlukan.

## Menjalankan di lokal

Butuh PHP 8.3+ dengan ekstensi `gd`, `pdo_mysql`, `mbstring`, `fileinfo`; Composer 2; Node 20.19+ atau 22.12+; MySQL.

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate

# buat database dulu, mis. man2_mojokerto (utf8mb4_unicode_ci), lalu isi DB_* di .env
php artisan migrate --seed
php artisan storage:link

npm run dev          # atau: npm run build
php artisan serve
```

Buka `/login` dan masuk dengan `ADMIN_EMAIL` / `ADMIN_PASSWORD` dari `.env`. Ganti kata sandi setelah login pertama. Pendaftaran publik dinonaktifkan; akun baru dibuat admin.

### Variabel `.env` penting

| Kunci | Isi |
|---|---|
| `APP_URL` | URL publik, dipakai untuk tautan gambar dan sitemap |
| `DB_*` | Koneksi MySQL |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Akun admin pertama yang dibuat seeder |

`.env` tidak masuk repo (lihat `.gitignore`).

## Test

```bash
mysql -uroot -e "CREATE DATABASE man2_mojokerto_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
./vendor/bin/pest
```

Test memakai database `man2_mojokerto_test` (lihat `phpunit.xml`), bukan database utama.

## Konsep utama

### Pengaturan (`settings`)

Tabel kunci/nilai dengan tipe (`text`, `textarea`, `color`, `image`, `url`, `email`, `tel`, `boolean`) dan grup. Halaman **Admin → Pengaturan** membaca tabel ini, jadi pengaturan baru cukup ditambah lewat seeder atau migrasi, tanpa mengubah form. Nilai di-cache (`App\Support\Settings`) dan cache dibersihkan otomatis saat disimpan.

### Tema

Admin hanya memilih dua warna: primary dan accent. `App\Support\Theme` menghitung turunannya dan memasang CSS variables di `<head>`:

| Variabel | Rumus |
|---|---|
| `--p` | primary |
| `--a` | accent |
| `--d` | primary + hitam 50% |
| `--t` | primary + putih 91% |
| `--tl` | primary + putih 84% |
| `--ln` | primary + putih 86% |
| `--m` | primary + #555 60% |
| `--g` | primary + #fdfbf5 96% |

Komponen hanya memakai kelas Tailwind `p a d t tl ln m g` yang menunjuk ke variabel ini. Server menolak kombinasi warna yang membuat teks utama di bawah kontras 4.5:1. Halaman pengaturan menampilkan pratinjau dan rasio kontras sebelum disimpan.

### Menu (`menus`)

Bertingkat lewat `parent_id`, dengan `location` = `header`, `topbar`, atau `footer`. Setiap item berisi `url` (path internal atau URL eksternal) atau `route` (nama route Laravel), plus `sort`, `is_active`, dan `new_tab`. Pohon menu di-cache dan dibersihkan saat ada perubahan. CRUD dan pengurutan drag-and-drop menyusul di Tahap 2.

### Peran

| Peran | Akses |
|---|---|
| admin | semua |
| humas | berita, pengumuman, galeri |
| guru | profil sendiri |

Peta peran dan izin ada di `App\Support\Roles`. Jalankan ulang `php artisan db:seed --class=RoleSeeder` setelah mengubahnya.

### Gambar

Unggahan raster dikonversi ke WebP dan diperkecil (`App\Services\ImageService`), lalu disimpan di disk `public`. SVG dan ICO disimpan apa adanya. Tipe yang diizinkan: PNG, JPG, WebP, SVG, ICO, maksimal 2 MB.

## Sumber data awal

Seeder memakai data dari man2mojokerto.sch.id (dibaca 4 Desember 2026): alamat, telepon, WhatsApp, email, media sosial, NPSN/NSS, visi, struktur menu, dan link terkait. Data yang tidak ada di sumber ditandai `[placeholder: ...]`. Meta description lama tidak disalin.

## Deploy

### Nginx + PHP-FPM

```nginx
server {
    listen 80;
    server_name man2mojokerto.sch.id;
    root /var/www/man2-mojokerto/public;
    index index.php;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    client_max_body_size 20M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~* \.(?:css|js|woff2|webp|png|jpg|svg|ico)$ {
        expires 30d;
        access_log off;
        try_files $uri =404;
    }

    location ~ /\.(?!well-known) { deny all; }
}
```

Langkah rilis:

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan storage:link
php artisan optimize
```

Folder `storage/` dan `bootstrap/cache/` harus bisa ditulis oleh user PHP-FPM.

### Cloudflare Tunnel

Untuk server tanpa IP publik, jalankan Nginx seperti di atas di `localhost:80`, lalu:

```bash
cloudflared tunnel create man2
cloudflared tunnel route dns man2 man2mojokerto.sch.id
cloudflared tunnel run --url http://localhost:80 man2
```

Set `APP_URL=https://man2mojokerto.sch.id`, lalu daftarkan proxy Cloudflare di `bootstrap/app.php` (`$middleware->trustProxies(at: '*')`) supaya URL HTTPS terbentuk dengan benar.

## Tahapan

- [x] Tahap 1: setup, tema, layout, pengaturan
- [ ] Tahap 2: model, migrasi, seeder, CRUD admin (termasuk menu dan section beranda). Model, migrasi, dan seeder selesai; CRUD admin belum.
- [x] Tahap 3: beranda dinamis, berita, guru, alumni, galeri (desain editorial, branch `redesign-beranda`)
- [ ] Tahap 4: layanan, Ma'had, perpustakaan, pengaduan, halaman dinamis
- [ ] Tahap 5: chatbot, pencarian, penghitung pengunjung, cache
- [ ] Tahap 6: impor berita WordPress, SEO, test, optimasi

## Konten awal dan desain beranda

Seeder mengisi konten asli dari situs lama man2mojokerto.sch.id (WordPress REST API): 60 berita dan prestasi terbaru beserta posternya (`database/seeders/data/`), halaman sambutan, profil, sejarah, dan standar pelayanan, 10 agenda, 4 edisi Majalah FAST, dan 12 kategori Taman Baca Digital. Bagian yang di situs lama memang kosong (deskripsi program, Zona Integritas, profil Ma'had dan perpustakaan, direktori guru, alumni) diisi penanda `[... belum tersedia]` atau disembunyikan, tidak dikarang.

Beranda dirakit dari tabel `home_sections`: urutan, judul, subjudul, dan teks tombol diatur dari sana. Section yang datanya kosong (misalnya alumni) tidak ditampilkan. Setiap angka di strip fakta wajib punya tautan sumber.

Arah desain: editorial seperti sampul majalah. Fraunces untuk judul, Plus Jakarta Sans untuk teks, garis emas pendek sebelum label kecil sebagai motif, dan poster berita dipertahankan dalam rasio 4:5 karena hampir semua poster Humas berformat Instagram.

URL media disimpan relatif (`/storage/...`) supaya situs jalan di domain mana pun.
