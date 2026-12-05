import Icon from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import Poster from '@/Components/Site/Poster';
import { StoryTile } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { LEVEL_LABEL } from '@/lib/format';
import type { PostCard } from '@/types';
import { Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

interface Item { id: number; title: string; holder: string | null; level: string | null; year: number | null; image: string | null; url: string | null }

const LEVELS = ['internasional', 'nasional', 'provinsi', 'kota', 'kabupaten'];

/** Keeps the chosen filters in the address bar, so a filtered list can be shared or bookmarked. */
function syncUrl(tingkat: string | null, tahun: number | null) {
    const url = new URL(window.location.href);
    url.searchParams.delete('tingkat');
    url.searchParams.delete('tahun');
    if (tingkat) url.searchParams.set('tingkat', tingkat);
    if (tahun) url.searchParams.set('tahun', String(tahun));
    window.history.replaceState(window.history.state, '', url.pathname + url.search);
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button type="button" aria-pressed={active} onClick={onClick}
            className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${active ? 'border-p bg-p text-white' : 'border-ln bg-w text-d hover:border-p'}`}>
            {children}
        </button>
    );
}

export default function Achievements({ items, stories }: { items: Item[]; stories: PostCard[] }) {
    const levels = LEVELS.filter((l) => items.some((i) => i.level === l));
    const years = [...new Set(items.map((i) => i.year).filter((y): y is number => !!y))].sort((a, b) => b - a);

    const [tingkat, setTingkat] = useState<string | null>(null);
    const [tahun, setTahun] = useState<number | null>(null);
    // Read the filters from the address after the first render, so the server-rendered HTML and the browser agree.
    useEffect(() => {
        const p = new URLSearchParams(window.location.search);
        const t = p.get('tingkat');
        const y = Number(p.get('tahun'));
        if (t && levels.includes(t)) setTingkat(t);
        if (y && years.includes(y)) setTahun(y);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const choose = (t: string | null, y: number | null) => { setTingkat(t); setTahun(y); syncUrl(t, y); };
    const shown = useMemo(() => items.filter((i) => (!tingkat || i.level === tingkat) && (!tahun || i.year === tahun)), [items, tingkat, tahun]);
    const filtered = !!(tingkat || tahun);

    return (
        <PublicLayout title="Prestasi Siswa" description="Daftar prestasi siswa MAN 2 Mojokerto menurut tingkat dan tahun, lengkap dengan tautan ke beritanya.">
            <PageHeader
                title="Prestasi Siswa"
                kicker={`${items.length} prestasi tercatat`}
                summary="Capaian siswa MAN 2 Mojokerto di tingkat kabupaten hingga nasional. Pilih tingkat atau tahun untuk menyaring."
                crumbs={[{ label: 'Prestasi' }]}
            />

            <div className="container-site py-10 lg:py-14">
                {items.length === 0 ? (
                    <p className="max-w-xl text-m">Belum ada prestasi yang dicatat. Kabar prestasi tetap bisa dibaca di <Link href="/berita?kategori=prestasi" className="font-semibold text-p underline underline-offset-4">arsip berita prestasi</Link>.</p>
                ) : (
                    <>
                        <div className="flex flex-col gap-4 border-b border-ln pb-5">
                            {levels.length > 1 && (
                                <div role="group" aria-label="Tingkat" className="flex flex-wrap items-center gap-2">
                                    <span className="mr-1 w-14 text-sm text-m">Tingkat</span>
                                    <FilterButton active={!tingkat} onClick={() => choose(null, tahun)}>Semua</FilterButton>
                                    {levels.map((l) => <FilterButton key={l} active={tingkat === l} onClick={() => choose(l, tahun)}>{LEVEL_LABEL[l] ?? l}</FilterButton>)}
                                </div>
                            )}
                            {years.length > 1 && (
                                <div role="group" aria-label="Tahun" className="flex flex-wrap items-center gap-2">
                                    <span className="mr-1 w-14 text-sm text-m">Tahun</span>
                                    <FilterButton active={!tahun} onClick={() => choose(tingkat, null)}>Semua</FilterButton>
                                    {years.map((y) => <FilterButton key={y} active={tahun === y} onClick={() => choose(tingkat, y)}>{y}</FilterButton>)}
                                </div>
                            )}
                        </div>

                        <p className="mt-5 flex flex-wrap items-center gap-3 text-sm text-m" aria-live="polite">
                            {shown.length} prestasi{filtered && ' sesuai pilihan'}
                            {filtered && <button type="button" onClick={() => choose(null, null)} className="min-h-11 font-semibold text-p underline underline-offset-4">Hapus filter</button>}
                        </p>

                        {shown.length === 0 ? (
                            <p className="mt-6 text-m">Tidak ada prestasi untuk pilihan ini.</p>
                        ) : (
                            <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                                {shown.map((a) => (
                                    <li key={a.id}>
                                        <article className="story relative">
                                            <div className="relative">
                                                <Poster src={a.image} className="rounded-2xl" />
                                                {a.level && (
                                                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-a px-2.5 py-1 text-[0.6875rem] font-extrabold text-d shadow">
                                                        <Icon name="trophy" size={12} strokeWidth={2.2} />{LEVEL_LABEL[a.level] ?? a.level}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="story-title mt-3 text-base font-bold leading-snug text-d">
                                                {a.url ? <Link href={a.url} className="after:absolute after:inset-0">{a.title}</Link> : a.title}
                                            </h2>
                                            <p className="mt-1 text-sm text-m">{[a.holder, a.year].filter(Boolean).join(' · ')}</p>
                                            {a.url && <p className="mt-2 text-sm font-semibold text-p">Baca beritanya</p>}
                                        </article>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </>
                )}

                {stories.length > 0 && (
                    <section aria-labelledby="ach-stories" className="mt-16 border-t border-ln pt-10">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                            <h2 id="ach-stories" className="h-section">Kabar prestasi terbaru</h2>
                            <Link href="/berita?kategori=prestasi" className="link-more">Semua berita prestasi<Icon name="arrowRight" size={14} /></Link>
                        </div>
                        <div className="rail mt-8 sm:grid sm:grid-cols-3 sm:gap-6">{stories.map((p) => <StoryTile key={p.id} post={p} />)}</div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
