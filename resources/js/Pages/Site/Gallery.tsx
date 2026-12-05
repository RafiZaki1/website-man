import Icon from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatDate } from '@/lib/format';
import { useCallback, useEffect, useRef, useState } from 'react';

type Photo = { src: string | null; caption: string | null; width: number | null; height: number | null };
type Album = { title: string; slug: string; date: string | null; description: string | null; cover: string | null; photos: Photo[] };

export default function Gallery({ albums }: { albums: Album[] }) {
    const [open, setOpen] = useState<{ a: number; p: number } | null>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const lastFocus = useRef<HTMLElement | null>(null);

    const show = (a: number, p: number) => { lastFocus.current = document.activeElement as HTMLElement; setOpen({ a, p }); };
    const close = useCallback(() => { setOpen(null); lastFocus.current?.focus(); }, []);
    const step = useCallback((d: number) => setOpen((o) => o && { a: o.a, p: (o.p + d + albums[o.a].photos.length) % albums[o.a].photos.length }), [albums]);

    useEffect(() => {
        if (!open) return;
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
        };
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
    }, [open, close, step]);

    const cur = open ? albums[open.a].photos[open.p] : null;

    return (
        <PublicLayout title="Galeri Kegiatan" description="Dokumentasi foto kegiatan MAN 2 Mojokerto: upacara, lomba, kegiatan ekstrakurikuler, dan acara madrasah lainnya, dikelompokkan per album.">
            <PageHeader title="Galeri Kegiatan" kicker="Galeri" summary="Dokumentasi kegiatan siswa dan madrasah dari liputan Humas." crumbs={[{ label: 'Galeri' }]} />
            <div className="container-site space-y-16 py-12 sm:py-16">
                {albums.length === 0 && <p className="rounded-2xl border border-dashed border-ln bg-w p-8 text-m">Belum ada album yang dipublikasikan.</p>}
                {albums.map((a, ai) => (
                    <section key={a.slug} id={a.slug} aria-labelledby={`${a.slug}-t`} className="scroll-mt-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-tl pb-3">
                            <h2 id={`${a.slug}-t`} className="font-serif text-2xl font-semibold sm:text-3xl">{a.title}</h2>
                            <p className="text-sm text-m">{a.photos.length} foto{a.date && <> / {formatDate(a.date)}</>}</p>
                        </div>
                        {a.description && <p className="mt-3 max-w-2xl text-m">{a.description}</p>}
                        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {a.photos.map((p, pi) => (
                                <li key={pi}>
                                    <button type="button" onClick={() => show(ai, pi)} className="group block w-full overflow-hidden rounded-2xl bg-tl" aria-label={`Perbesar foto ${pi + 1}: ${p.caption ?? a.title}`}>
                                        {p.src && <img src={p.src} alt="" width={p.width ?? 720} height={p.height ?? 900} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>

            {open && cur && (
                <div role="dialog" aria-modal="true" aria-label={albums[open.a].title} className="fixed inset-0 z-50 flex flex-col bg-d/95 text-white" onClick={(e) => e.target === e.currentTarget && close()}>
                    <div className="flex items-center justify-between gap-4 p-4">
                        <p className="text-sm text-tl">{albums[open.a].title} / {open.p + 1} dari {albums[open.a].photos.length}</p>
                        <button ref={closeRef} type="button" onClick={close} className="btn-ghost-light"><Icon name="close" /> Tutup</button>
                    </div>
                    <div className="flex min-h-0 flex-1 items-center justify-center gap-2 px-2 pb-4" onClick={(e) => e.target === e.currentTarget && close()}>
                        <button type="button" onClick={() => step(-1)} className="btn-ghost-light shrink-0 px-3" aria-label="Foto sebelumnya"><Icon name="arrowLeft" /></button>
                        <figure className="flex max-h-full min-h-0 flex-col items-center">
                            {cur.src && <img src={cur.src} alt={cur.caption ?? ''} width={cur.width ?? 720} height={cur.height ?? 900} className="max-h-[78vh] w-auto object-contain" />}
                            {cur.caption && <figcaption className="mt-3 max-w-xl text-center text-sm text-t">{cur.caption}</figcaption>}
                        </figure>
                        <button type="button" onClick={() => step(1)} className="btn-ghost-light shrink-0 px-3" aria-label="Foto berikutnya"><Icon name="arrowRight" /></button>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
