<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

/**
 * Static pages. Text marked [placeholder] was empty on the official site and needs the madrasah's input.
 */
class PageSeeder extends Seeder
{
    public function run(): void
    {
        $misi = [
            'Meningkatkan pemahaman dan pengamalan ajaran Islam dalam kehidupan sehari-hari.',
            'Menumbuhkembangkan penghayatan dan pengamalan nilai-nilai Islam serta budaya bangsa sebagai sumber kearifan dalam bertindak yang berakhlakul karimah.',
            'Mengembangkan pembelajaran dan bimbingan secara intensif di bidang pengetahuan dan keterampilan (life skill) sebagai bekal kemandirian hidup.',
            'Menjalin kerjasama lintas sektoral untuk mengembangkan potensi siswa dalam rangka memberikan pengalaman di bidang usaha dan dunia kerja.',
            'Mengembangkan potensi akademik peserta didik melalui proses penelitian/riset di bidang ilmu pengetahuan dan teknologi.',
            'Mengembangkan pembelajaran saintifik yang aktif, inovatif, kreatif, efektif, dan menyenangkan untuk meningkatkan kompetensi lulusan yang unggul dan kompetitif.',
            'Meningkatkan kecerdasan secara intensif, daya saing dan daya banding yang sehat untuk meraih prestasi akademik maupun non akademik.',
            'Membangun budaya madrasah dalam belajar dan berliterasi yang kompetitif sebagai daya saing ke jenjang pendidikan yang lebih tinggi.',
            'Menciptakan lingkungan madrasah yang bersih, sehat, indah, kondusif dan harmonis.',
            'Mewujudkan madrasah yang memenuhi standar nasional pendidikan.',
            'Mewujudkan madrasah yang berorientasi pada standar internasional.',
        ];

        $standar = [
            'Permohonan Legalisir Raport', 'Permohonan Legalisir SKL', 'Pelayanan Permohonan Legalisir Ijazah', 'Pengambilan Ijazah',
            'Surat Keterangan Pengganti Ijazah', 'Surat Keterangan Kesalahan Penulisan Ijazah', 'Surat Keterangan Pengganti Ijazah karena Rusak',
            'Surat Keterangan Rekomendasi Siswa', 'Surat Keterangan Kelakuan Baik Siswa', 'Surat Keterangan Keaktifan Siswa',
            'Promosi Produk yang Ingin Masuk ke MAN 2 Mojokerto', 'Kampus Fair', 'Konsultasi setelah Lulus oleh BK', 'Konsultasi Jurusan ke Jenjang D-3/S-1',
            'Pengaduan Masyarakat', 'Peminjaman Tempat dan Prasarana', 'Peminjaman Alat Penunjang Kegiatan Belajar Mengajar (KBM)',
            'Perizinan Siswa Pulang karena Keperluan Mendadak', 'Pelayanan UKS', 'Izin Meninggalkan Kelas (Kegiatan OSIS)', 'Penerimaan Surat Masuk',
            'Mutasi Masuk Siswa', 'Mutasi Keluar Siswa', 'Informasi MAN 2 Mojokerto', 'Informasi PPDB', 'Home Visit', 'Pelayanan Orang Tua/Wali Siswa',
            'PPL di MAN 2 Mojokerto', 'Izin Penelitian Mahasiswa', 'Peminjaman Buku Perpustakaan', 'Informasi melalui Majalah Cetak',
            'Informasi melalui Majalah Digital', 'Informasi melalui Majalah Dinding', 'Informasi melalui Media Sosial',
            'Informasi Dakwah Islami melalui Flyer Hikmah Jumat', 'Penyambutan Siswa Datang',
        ];

        $pages = [
            'profil-visi-misi' => [
                'Profil, Visi dan Misi',
                'Data institusi, visi, dan misi Madrasah Aliyah Negeri 2 Mojokerto.',
                '<h2>Data institusi</h2><table><tbody>'
                .'<tr><th>Nama</th><td>MAN 2 Mojokerto</td></tr><tr><th>Jenjang</th><td>Madrasah Aliyah (setara SMA)</td></tr>'
                .'<tr><th>Status</th><td>Negeri</td></tr><tr><th>Akreditasi</th><td>A</td></tr><tr><th>NPSN</th><td>60728127</td></tr>'
                .'<tr><th>NSS</th><td>131135160001</td></tr><tr><th>Alamat</th><td>Jl. R.A. Basuni No. 306 Sooko, Mojokerto 61361</td></tr>'
                .'<tr><th>Telepon/Faks</th><td>0321 322468</td></tr><tr><th>Email</th><td>man2mojokerto@kemenag.id</td></tr></tbody></table>'
                .'<h2>Visi</h2><p>Terwujudnya madrasah yang Islami, terampil, riset, cerdas dan berwawasan global.</p>'
                .'<h2>Misi</h2><ol><li>'.implode('</li><li>', $misi).'</li></ol>',
            ],
            'sambutan' => [
                'Sambutan Kepala Madrasah',
                'Sambutan Drs. Rahmad Basuki, M.Pd., Kepala MAN 2 Mojokerto.',
                '<p>Assalamu\'alaikum Wr. Wb.</p><p>Bapak/Ibu yang sangat dimuliakan Allah SWT,</p>'
                .'<p>Kita sama-sama tahu bahwa dunia saat ini sudah memasuki era Globalisasi, era Teknologi yang begitu luar biasa, era masyarakat milenial yang tidak dapat kita pungkiri lagi. Dampak dari teknologi adalah sangat luar biasa mengubah tatanan kehidupan manusia. Dari perubahan yang luar biasa ini, dunia pendidikan mengalami tantangan yang sangat luar biasa, terutama pendidikan di madrasah.</p>'
                .'<p>Oleh karena itu, saya Drs. Rahmad Basuki, M.Pd. selaku kepala madrasah MAN 2 Mojokerto, harus mengajak seluruh stakeholder, keluarga besar MAN 2 Mojokerto untuk senantiasa berinovasi, berkreasi menghadapi tantangan yang semakin mengglobal.</p>'
                .'<p>Seiring dengan itu MAN 2 Mojokerto mengusung visi yaitu terwujudnya madrasah yang Islami, Terampil, Cerdas, Riset dan berwawasan Global. Berangkat dari visi MAN 2 Mojokerto tersebut, saya mencanangkan program 5 M, lima madrasah:</p>'
                .'<ol><li>Madrasah berbasis Pesantren</li><li>Madrasah berbasis riset</li><li>Madrasah berbasis vokasi atau keterampilan</li><li>Madrasah berwawasan Global</li><li>Madrasah berbasis Adiwiyata</li></ol>'
                .'<p>Dari program 5 M ini, harapannya adalah MAN 2 Mojokerto mampu meningkatkan kompetensi, menuju siswa/i lulusan MAN 2 Mojokerto yang memiliki karakter kuat, mempunyai kompetensi intelektual yang canggih, mempunyai peradaban dan tidak hanya sukses di dunia tetapi juga dapat meraih keberhasilan di akhirat.</p>'
                .'<p>Akhirnya, mari kita semua berdoa, memohon pertolongan Allah SWT. Dengan harapan MAN 2 Mojokerto mampu melahirkan generasi yang berakhlaqul karimah, berintelektual yang tinggi dan kecerdasan yang luar biasa.</p>'
                .'<p>Semoga Allah SWT memberikan petunjuk kepada kita semua keluarga besar MAN 2 Mojokerto.</p><p>Saya akhiri, Ihdinash shirathal mustaqim.</p>',
            ],
            'sejarah' => [
                'Sejarah MAN 2 Mojokerto',
                'Dari Sekolah Guru Agama Islam tahun 1948 hingga menjadi MAN 2 Mojokerto pada 2017.',
                '<p>Sejarah singkat MAN Mojokerto bermula dari suatu lembaga Pendidikan Guru Agama Islam (PGA) yang bertujuan untuk memenuhi kebutuhan guru pendidikan agama Islam di sekolah-sekolah rendah negeri. Hal ini berdasarkan surat keputusan bersama Menteri Pendidikan dan Kebudayaan dengan Menteri Agama pada tanggal 2 Desember 1946 no. 1142/BH.A tentang penyediaan guru agama secara kilat dan cepat, sehingga ditetapkan rencana pendidikan guru agama Islam jangka pendek dan jangka panjang. Untuk mewujudkan rencana tersebut, maka pada tanggal 16 Mei 1948 mulai didirikan Sekolah Guru Hakim Islam (SGHI) dan Sekolah Guru Agama Islam (SGAI). Selanjutnya berdasarkan ketetapan Menteri Agama tertanggal 15 Agustus 1951 no. 7 SGAI diubah menjadi Pendidikan Guru Agama (PGA 5 tahun) yang siswanya berasal dari lulusan sekolah rendah atau madrasah rendah.</p>'
                .'<p>Berdasarkan surat ketetapan Menteri Agama tanggal 21 November 1953 no. 35, lama belajar di PGA ditambah 1 tahun, sehingga menjadi 6 tahun, dan diubah menjadi dua bagian, yaitu: pertama, Pendidikan Guru Agama Pertama (PGAP), lama belajarnya 4 tahun (kelas 1 s/d kelas 4) dan kedua, Pendidikan Guru Agama Atas (PGAA), lama belajarnya 2 tahun (kelas 5 dan kelas 6). Selanjutnya, pada tahun ajaran 1958/1959 PGAP dan PGAA dilebur menjadi PGAN 6 Tahun Mojokerto.</p>'
                .'<p>Perkembangan berikutnya, dengan adanya surat keputusan Menteri Agama tanggal 16 Maret 1978 no. 16, PGAN 6 tahun dipecah lagi menjadi dua lembaga pendidikan yaitu: pertama, kelas 1 s/d 3 menjadi Madrasah Tsanawiyah Negeri (MTsN) Mojokerto, dan kedua, kelas 4 s/d 6 menjadi Pendidikan Guru Agama Negeri (PGAN) Mojokerto. Selanjutnya berdasarkan Keputusan Menteri Agama no. 42 tanggal 1 Juli 1992 PGAN Mojokerto beralih fungsi menjadi Madrasah Aliyah Negeri (MAN) Mojokerto dan pada tahun 2017 berubah menjadi MAN 2 Mojokerto. PGAN Mojokerto telah mencapai kejayaan, hal ini berkaitan dengan keberhasilan outputnya yang dominan di tengah-tengah masyarakat.</p>'
                .'<p>Rata-rata alumni PGAN Mojokerto menjadi orang yang berpengaruh di masyarakat. Selain itu juga banyak yang menjadi pejabat penting di lingkungan Departemen Agama maupun departemen lain. Harapan ke depan setelah PGAN Mojokerto beralih fungsi ke MAN 2 Mojokerto, semua komponen yang ada tentu ingin mempertahankan citra lembaga pendidikan favorit yang berada di Jalan R.A. Basuni 306 Sooko Mojokerto ini.</p>',
            ],
            'standar-pelayanan-publik' => [
                'Standar Pelayanan Publik',
                '36 standar pelayanan publik MAN 2 Mojokerto berdasarkan SK Standar Pelayanan.',
                '<p>MAN 2 Mojokerto menetapkan 36 standar pelayanan publik melalui SK Standar Pelayanan Publik dan Maklumat Pelayanan.</p><ol><li>'.implode('</li><li>', $standar).'</li></ol>',
            ],
            'zona-integritas' => [
                'Zona Integritas',
                'Pembangunan Zona Integritas di MAN 2 Mojokerto.',
                '<p>[placeholder: penjelasan program Zona Integritas MAN 2 Mojokerto. Halaman ini kosong di situs lama dan perlu diisi oleh tim ZI madrasah.]</p>',
            ],
            'tentang-perpustakaan' => [
                'Tentang Perpustakaan',
                'Perpustakaan MAN 2 Mojokerto dan Taman Baca Digital.',
                '<p>[placeholder: profil perpustakaan, jam layanan, dan tata tertib peminjaman. Halaman ini kosong di situs lama.]</p>',
            ],
            'mahad-fazat' => [
                "Ma'had Fazat",
                'Asrama santri MAN 2 Mojokerto.',
                "<p>[placeholder: profil Ma'had Fazat, program, dan fasilitas asrama. Halaman ini kosong di situs lama.]</p>",
            ],
        ];

        foreach ($pages as $slug => [$title, $summary, $body]) {
            Page::firstOrCreate(['slug' => $slug], ['title' => $title, 'summary' => $summary, 'body' => clean($body), 'meta_description' => $summary]);
        }
    }
}
