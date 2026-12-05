import Icon from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import Poster from '@/Components/Site/Poster';
import { StoryRow } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatDate } from '@/lib/format';
import { isExternal, useSite, waHref } from '@/lib/site';
import SmartLink from '@/Components/Site/SmartLink';
import type { Paginated, PostCard } from '@/types';
import { Link, router } from '@inertiajs/react';
import { IS_STATIC } from '@/lib/static';
import { useEffect, useState, type FormEvent } from 'react';

interface Props {
    posts: Paginated<PostCard>;
    filters: { q: string; tahun: number | null; kategori: string | null };
    popular: PostCard[];
    announcements: { title: string; url: string | null; created_at: string }[];
    categories: { name: string; slug: string; posts_count: number }[];
    years: number[];
}

type Filters = Props['filters'];

function query(f: Filters) {
    const q: Record<string, string | number> = {};
    if (f.q) q.q = f.q;
    if (f.tahun) q.tahun = f.tahun;
    if (f.kategori) q.kategori = f.kategori;
    return q;
}

/** Filters asked for in the address bar; only read in the static export, where the server did not apply them. */
function urlFilters(): Filters | null {
    if (!IS_STATIC || typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search);
    const q = (p.get('q') ?? '').trim().slice(0, 100);
    return q ? { q, kategori: p.get('kategori'), tahun: Number(p.get('tahun')) || null } : null;
}

export default function PostsIndex({ posts: serverPosts, filters: serverFilters, popular, announcements, categories, years }: Props) {
    const { text } = useSite();
    // The static export pre-builds every category/year/page list, but free-text search cannot be pre-built:
    // there the browser filters a small index of all posts (cari.json) instead.
    // Read after the first render, so the HTML rendered ahead of time and the browser start out identical.
    const [wanted, setWanted] = useState<Filters | null>(null);
    useEffect(() => setWanted(urlFilters()), []);
    const [found, setFound] = useState<PostCard[] | null>(null);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        if (!wanted) return;
        setLoading(true);
        const needle = wanted.q.toLowerCase();
        fetch('/cari.json')
            .then((r) => r.json())
            .then((all: PostCard[]) => setFound(all.filter((p) =>
                `${p.title} ${p.excerpt ?? ''}`.toLowerCase().includes(needle)
                && (!wanted.kategori || p.category?.slug === wanted.kategori)
                && (!wanted.tahun || (p.published_at ?? '').startsWith(String(wanted.tahun))))))
            .catch(() => setFound([]));
    }, [wanted]);
    const filters = wanted ?? serverFilters;
    const posts: Paginated<PostCard> = wanted ? { ...serverPosts, data: found ?? [], total: found?.length ?? 0, current_page: 1, last_page: 1, links: [] } : serverPosts;

    const [q, setQ] = useState(filters.q);
    useEffect(() => { if (wanted) setQ(wanted.q); }, [wanted]);
    useEffect(() => { if (found) setLoading(false); }, [found]);
    const go = (f: Filters) => router.get('/berita', query(f), { preserveScroll: true, onStart: () => setLoading(true), onFinish: () => setLoading(false) });
    const submit = (e: FormEvent) => { e.preventDefault(); go({ ...filters, q }); };

    const current = categories.find((c) => c.slug === filters.kategori);
    const filtered = !!(filters.q || filters.tahun || filters.kategori);
    const [first, ...rest] = posts.data;
    const showLead = posts.current_page === 1 && !filtered && first;
    const list = showLead ? rest : posts.data;
    const wa = text('whatsapp');

    return (
        <PublicLayout
            title={current ? `Kabar ${current.name}${filters.tahun ? ` ${filters.tahun}` : ''}` : `Kabar Madrasah${filters.tahun ? ` ${filters.tahun}` : ''}`}
            description={`Arsip ${current ? `berita ${current.name.toLowerCase()}` : 'berita'} MAN 2 Mojokerto${filters.tahun ? ` tahun ${filters.tahun}` : ''}: liputan Humas tentang kegiatan, prestasi siswa, dan layanan madrasah.`}
        >
            <PageHeader
                title={current ? `Kabar ${current.name}` : 'Kabar Madrasah'}
                kicker={`${posts.total} tulisan`}
                summary="Liputan Humas MAN 2 Mojokerto tentang kegiatan, prestasi, dan layanan madrasah."
                crumbs={current ? [{ label: 'Berita', href: '/berita' }, { label: current.name }] : [{ label: 'Berita' }]}
            >
                <form onSubmit={submit} role="search" className="mt-8 flex max-w-xl gap-2">
                    <label htmlFor="news-q" className="sr-only">Cari berita</label>
                    <div className="relative flex-1">
                        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-m" />
                        <input id="news-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari judul atau isi berita" maxLength={100} className="field min-h-11 pl-10" />
                    </div>
                    <button type="submit" className="btn-primary">Cari</button>
                </form>
            </PageHeader>

            <div className="container-site grid gap-12 py-10 lg:grid-cols-12 lg:py-14">
                <div className="lg:col-span-8" aria-busy={loading}>
                    <div className="flex flex-col gap-4 border-b border-ln pb-5">
                        <div role="group" aria-label="Kategori" className="flex flex-wrap gap-x-6 gap-y-1">
                            {[{ name: 'Semua', slug: null as string | null, posts_count: 0 }, ...categories].map((c) => (
                                <button key={c.slug ?? 'all'} type="button" aria-pressed={filters.kategori === c.slug} onClick={() => go({ ...filters, kategori: c.slug })}
                                    className={`min-h-11 border-b-2 text-sm font-semibold ${filters.kategori === c.slug ? 'border-a text-d' : 'border-transparent text-m hover:text-d'}`}>
                                    {c.name}{c.posts_count ? <span className="ml-1.5 font-normal text-m">{c.posts_count}</span> : null}
                                </button>
                            ))}
                        </div>
                        {years.length > 1 && (
                            <div role="group" aria-label="Tahun" className="flex flex-wrap items-center gap-2">
                                <span className="mr-1 text-sm text-m">Tahun</span>
                                {[null, ...years].map((y) => (
                                    <button key={y ?? 'all'} type="button" aria-pressed={filters.tahun === y} onClick={() => go({ ...filters, tahun: y })}
                                        className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${filters.tahun === y ? 'border-p bg-p text-white' : 'border-ln bg-w text-d hover:border-p'}`}>
                                        {y ?? 'Semua'}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {filtered && (
                        <p className="mt-5 flex flex-wrap items-center gap-3 text-sm text-m" aria-live="polite">
                            {posts.total} hasil{filters.q && <> untuk <strong className="text-d">"{filters.q}"</strong></>}
                            <Link href="/berita" className="font-semibold text-p underline underline-offset-4">Hapus filter</Link>
                        </p>
                    )}

                    <div className={`transition-opacity ${loading ? 'opacity-50' : ''}`}>
                        {posts.data.length === 0 && !loading ? (
                            <div className="mt-10 rounded-2xl border border-dashed border-ln bg-w p-8">
                                <h2 className="font-serif text-2xl font-semibold">Belum ada berita yang cocok</h2>
                                <p className="mt-2 text-m">Coba kata kunci lain, atau lihat semua berita tanpa filter.</p>
                                <Link href="/berita" className="btn-primary mt-5">Lihat semua berita</Link>
                            </div>
                        ) : (
                            <>
                                {showLead && (
                                    <article className="story relative mt-8 grid gap-6 border-b border-ln pb-10 sm:grid-cols-[minmax(0,15rem)_1fr]">
                                        <Poster src={first.image} width={first.image_width} height={first.image_height} priority className="rounded-2xl" />
                                        <div className="flex flex-col">
                                            <p className="kicker text-xs">Terbaru</p>
                                            <h2 className="story-title mt-3 font-serif text-2xl font-semibold leading-tight sm:text-[2rem]">
                                                <Link href={first.url} className="after:absolute after:inset-0">{first.title}</Link>
                                            </h2>
                                            {first.excerpt && <p className="mt-3 line-clamp-4 leading-relaxed text-m">{first.excerpt}</p>}
                                            <p className="mt-auto pt-4 text-sm text-m">
                                                <span className="font-semibold text-p">{first.category?.name}</span> / <time dateTime={first.published_at ?? undefined}>{formatDate(first.published_at)}</time> / {first.reading_minutes} menit baca
                                            </p>
                                        </div>
                                    </article>
                                )}
                                <div className="grid gap-x-8 sm:grid-cols-2">
                                    {list.map((p) => (
                                        <div key={p.id} className="border-b border-ln py-6">
                                            <StoryRow post={p} showExcerpt headingLevel={2} />
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {posts.last_page > 1 && (
                        <nav aria-label="Halaman" className="mt-10 flex flex-wrap items-center gap-2">
                            {posts.links.map((l, i) => {
                                const label = l.label.replace(/&laquo;|&raquo;/g, '').trim().replace('Previous', 'Sebelumnya').replace('Next', 'Berikutnya');
                                return l.url ? (
                                    <Link key={i} href={l.url} preserveScroll={false} aria-current={l.active ? 'page' : undefined}
                                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm font-semibold ${l.active ? 'border-p bg-p text-white' : 'border-ln bg-w text-d hover:border-p'}`}>
                                        {label}
                                    </Link>
                                ) : (
                                    <span key={i} aria-hidden={label === '...' ? true : undefined} className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-sm text-m">{label}</span>
                                );
                            })}
                        </nav>
                    )}
                </div>

                <aside className="space-y-10 lg:col-span-4 lg:border-l lg:border-ln lg:pl-10">
                    {popular.length > 0 && (
                        <section aria-labelledby="popular-title">
                            <h2 id="popular-title" className="kicker">Paling banyak dibaca</h2>
                            <ol className="mt-4 divide-y divide-ln">
                                {popular.map((p, i) => (
                                    <li key={p.id} className="story relative grid grid-cols-[2rem_1fr] gap-3 py-4">
                                        <span className="font-serif text-2xl font-semibold leading-none text-a">{i + 1}</span>
                                        <span>
                                            <Link href={p.url} className="story-title font-serif font-semibold leading-snug text-d after:absolute after:inset-0">{p.title}</Link>
                                            <span className="mt-1 block text-xs text-m">{formatDate(p.published_at)}</span>
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}
                    {announcements.length > 0 && (
                        <section aria-labelledby="ann-title">
                            <h2 id="ann-title" className="kicker">Pengumuman</h2>
                            <ul className="mt-4 divide-y divide-ln">
                                {announcements.map((a) => (
                                    <li key={a.title} className="py-3">
                                        {a.url ? <SmartLink href={a.url} newTab={isExternal(a.url)} className="font-semibold text-d hover:text-p hover:underline">{a.title}</SmartLink> : <span className="font-semibold">{a.title}</span>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {wa && (
                        <section className="rounded-2xl bg-p p-6 text-white">
                            <h2 className="font-serif text-xl font-semibold text-white">Punya kabar untuk diliput?</h2>
                            <p className="mt-2 text-sm leading-relaxed text-t">Kirim informasi kegiatan atau prestasi ke Humas MAN 2 Mojokerto.</p>
                            <a href={waHref(wa)} target="_blank" rel="noopener noreferrer" className="btn-accent mt-5 w-full">
                                <Icon name="whatsapp" size={18} /> Hubungi Humas
                            </a>
                        </section>
                    )}
                </aside>
            </div>
        </PublicLayout>
    );
}
