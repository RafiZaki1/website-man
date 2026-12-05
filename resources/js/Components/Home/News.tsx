import Icon from '@/Components/Icon';
import SectionHead from '@/Components/Site/SectionHead';
import Poster from '@/Components/Site/Poster';
import Rail from '@/Components/Site/Rail';
import { StoryTile } from '@/Components/Site/StoryCard';
import { formatDate } from '@/lib/format';
import type { HomeSectionData, PostCard } from '@/types';
import { Link } from '@inertiajs/react';
import { useRef, useState, type KeyboardEvent } from 'react';

interface Data { items: PostCard[]; tabs: { name: string; slug: string; posts: PostCard[] }[]; total: number }
type Cfg = Record<string, string | undefined>;

/** Lead story with poster, a numbered list of the next headlines, older stories in a poster rail. Tabs swap in a category without a reload. */
export default function News({ s }: { s: HomeSectionData<Data, Cfg> }) {
    const c = s.config;
    const tabs = [{ name: c.latest_label || 'Terbaru', slug: '' }, ...s.data.tabs.map(({ name, slug }) => ({ name, slug }))];
    const [active, setActive] = useState('');
    const refs = useRef<(HTMLButtonElement | null)[]>([]);

    const onKey = (e: KeyboardEvent, i: number) => {
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        const next = (i + dir + tabs.length) % tabs.length;
        setActive(tabs[next].slug);
        refs.current[next]?.focus();
    };

    const [lead, ...rest] = s.data.items;
    const headlines = rest.slice(0, 4);
    const more = rest.slice(4);
    const tab = s.data.tabs.find((t) => t.slug === active);

    const tabList = (
        <div role="tablist" aria-label="Kategori berita" className="flex gap-1 overflow-x-auto rounded-full border border-ln bg-w p-1">
            {tabs.map((t, i) => (
                <button
                    key={t.slug || 'latest'}
                    ref={(el) => { refs.current[i] = el; }}
                    role="tab"
                    id={`tab-${t.slug || 'latest'}`}
                    aria-selected={active === t.slug}
                    aria-controls="news-panel"
                    tabIndex={active === t.slug ? 0 : -1}
                    onClick={() => setActive(t.slug)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${active === t.slug ? 'bg-p text-white' : 'text-m hover:text-p'}`}
                >
                    {t.name}
                </button>
            ))}
        </div>
    );

    return (
        <section aria-labelledby="news-title" className="bg-g py-12 sm:py-16">
            <div className="container-site">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <SectionHead id="news-title" kicker="Kabar madrasah" title={s.title} subtitle={s.subtitle} />
                    {tabList}
                </div>

                <div id="news-panel" role="tabpanel" aria-labelledby={`tab-${active || 'latest'}`} className="mt-8">
                    {tab ? (
                        <Rail label={`Kabar ${tab.name}`} head={
                            <Link href={`/berita?kategori=${tab.slug}`} className="link-more">Semua kabar {tab.name.toLowerCase()}<Icon name="arrowRight" size={14} /></Link>
                        }>
                            {tab.posts.map((p) => <StoryTile key={p.id} post={p} />)}
                        </Rail>
                    ) : (
                        <>
                            <div className="grid gap-5 lg:grid-cols-12">
                                {lead && (
                                    <article className="story relative grid gap-5 rounded-3xl border border-ln bg-w p-4 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-7 sm:p-5 lg:col-span-8">
                                        <Poster src={lead.image} width={lead.image_width} height={lead.image_height} className="rounded-2xl max-sm:aspect-[4/3]" />
                                        <div className="flex flex-col py-1 sm:pr-3">
                                            <p className="flex flex-wrap items-center gap-2 text-xs text-m">
                                                {lead.category && <span className="chip bg-t">{lead.category.name}</span>}
                                                <time dateTime={lead.published_at ?? undefined}>{formatDate(lead.published_at)}</time>
                                            </p>
                                            <h3 className="story-title mt-3 text-2xl font-extrabold leading-tight text-d sm:text-[1.875rem]">
                                                <Link href={lead.url} className="after:absolute after:inset-0">{lead.title}</Link>
                                            </h3>
                                            {lead.excerpt && <p className="mt-3 line-clamp-4 leading-relaxed text-m">{lead.excerpt}</p>}
                                            <p className="mt-auto flex items-center gap-2 pt-5 text-sm font-bold text-p">
                                                Baca berita <Icon name="arrowRight" size={16} />
                                                <span className="ml-auto text-xs font-medium text-m">{lead.reading_minutes} menit baca</span>
                                            </p>
                                        </div>
                                    </article>
                                )}
                                {headlines.length > 0 && (
                                    <div className="rounded-3xl border border-ln bg-w p-5 sm:p-6 lg:col-span-4">
                                        <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-m">Terbaru lainnya</h3>
                                        <ol className="mt-2 divide-y divide-ln">
                                            {headlines.map((p, i) => (
                                                <li key={p.id} className="story relative grid grid-cols-[2.25rem_1fr] gap-2 py-4 last:pb-0">
                                                    <span aria-hidden="true" className="text-2xl font-extrabold leading-none text-tl">{String(i + 1).padStart(2, '0')}</span>
                                                    <div className="min-w-0">
                                                        <h4 className="story-title line-clamp-3 text-[0.9375rem] font-bold leading-snug text-d">
                                                            <Link href={p.url} className="after:absolute after:inset-0">{p.title}</Link>
                                                        </h4>
                                                        <p className="mt-1 text-xs text-m">
                                                            {p.category && <span className="font-semibold text-p">{p.category.name} · </span>}
                                                            <time dateTime={p.published_at ?? undefined}>{formatDate(p.published_at)}</time>
                                                        </p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                )}
                            </div>
                            {more.length > 0 && (
                                <div className="mt-10">
                                    <Rail label="Berita sebelumnya" head={
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h3 className="text-lg font-extrabold">Sebelumnya</h3>
                                            {c.more_label && c.more_url && <Link href={c.more_url} className="link-more">{c.more_label}<Icon name="arrowRight" size={14} /></Link>}
                                        </div>
                                    }>
                                        {more.map((p) => <StoryTile key={p.id} post={p} />)}
                                    </Rail>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
