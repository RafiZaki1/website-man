import PublicLayout from '@/Layouts/PublicLayout';
import { IS_STATIC } from '@/lib/static';
import { Link } from '@inertiajs/react';

const COPY: Record<number, [string, string]> = {
    403: ['Akses ditolak', 'Halaman ini hanya bisa dibuka oleh pengguna yang berwenang.'],
    404: ['Halaman tidak ditemukan', 'Alamat yang dibuka tidak ada atau sudah dipindahkan. Beberapa halaman situs lama memang belum dipindahkan ke situs ini.'],
    419: ['Sesi berakhir', 'Muat ulang halaman, lalu coba kirim formulir sekali lagi.'],
    429: ['Terlalu banyak permintaan', 'Tunggu sebentar sebelum mencoba lagi.'],
    503: ['Situs sedang dirawat', 'Situs MAN 2 Mojokerto sedang diperbarui dan akan kembali sebentar lagi.'],
};

export default function Error({ status }: { status: number }) {
    const [title, body] = COPY[status] ?? ['Terjadi gangguan', 'Ada masalah di server kami. Coba lagi beberapa saat lagi.'];
    return (
        <PublicLayout title={title}>
            <section className="container-site grid gap-8 py-16 sm:py-24 lg:grid-cols-12">
                <p aria-hidden="true" className="font-serif text-[6rem] font-semibold leading-none text-a sm:text-[9rem] lg:col-span-4">{status}</p>
                <div className="lg:col-span-8">
                    <p className="kicker">Kode {status}</p>
                    <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-m">{body}</p>
                    {status === 404 && (
                        <form action={IS_STATIC ? '/berita' : '/cari'} method="get" role="search" className="mt-8 flex max-w-xl gap-2">
                            <label htmlFor="nf-q" className="sr-only">Cari di situs</label>
                            <input id="nf-q" name="q" type="search" maxLength={100} placeholder="Cari berita atau informasi" className="field min-h-11 flex-1" />
                            <button type="submit" className="btn-primary">Cari</button>
                        </form>
                    )}
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link href="/" className="btn-primary px-6">Kembali ke beranda</Link>
                        <Link href="/berita" className="link-more">Baca kabar madrasah</Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
