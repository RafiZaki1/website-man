import Icon from '@/Components/Icon';
import Poster from '@/Components/Site/Poster';
import SectionHead from '@/Components/Site/SectionHead';
import { StoryRow, StoryTile } from '@/Components/Site/StoryCard';
import { formatDate } from '@/lib/format';
import type { HomeSectionData, PostCard } from '@/types';
import { Link } from '@inertiajs/react';
import { useRef, useState, type KeyboardEvent } from 'react';

interface Data { items: PostCard[]; tabs: { name: string; slug: string; posts: PostCard[] }[]; total: number }
type Cfg = Record<string, string | undefined>;

/** Lead story large, three headlines beside it, the rest as a poster rail. Tabs swap in a category without a reload. */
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
    const side = rest.slice(0, 3);
    const rail = rest.slice(3, 7);
    const tab = s.data.tabs.find((t) => t.slug === active);

    return (
        <section aria-labelledby="news-title" className="py-14 sm:py-20">
            <div className="container-site">
                <SectionHead id="news-title" title={s.title} subtitle={s.subtitle} action={{ label: c.more_label, url: c.more_url }} />

                <div role="tablist" aria-label="Kategori berita" className="mt-8 flex gap-6 overflow-x-auto border-b border-ln">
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
                            className={`-mb-px min-h-11 shrink-0 border-b-2 text-sm font-semibold transition-colors ${active === t.slug ? 'border-a text-d' : 'border-transparent text-m hover:text-d'}`}
                        >
                            {t.name}
                        </button>
                    ))}
                </div>

                <div id="news-panel" role="tabpanel" aria-labelledby={`tab-${active || 'latest'}`} className="pt-8">
                    {tab ? (
                        <>
                            <div className="rail sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
                                {tab.posts.map((p) => <StoryTile key={p.id} post={p} />)}
                            </div>
                            <p className="mt-6">
                                <Link href={`/berita?kategori=${tab.slug}`} className="link-more">
                                    Semua kabar {tab.name.toLowerCase()}
                                    <Icon name="arrowRight" size={16} />
                                </Link>
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="grid gap-10 lg:grid-cols-12">
                                {lead && (
                                    <article className="story relative grid gap-6 sm:grid-cols-2 lg:col-span-7">
                                        <Poster src={lead.image} width={lead.image_width} height={lead.image_height} className="rounded-sm" />
                                        <div className="flex flex-col">
                                            <p className="text-xs font-semibold text-m">
                                                <span className="text-p">{lead.category?.name}</span>{' '}
                                                <time dateTime={lead.published_at ?? undefined}>{formatDate(lead.published_at)}</time>
                                            </p>
                                            <h3 className="story-title mt-3 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
                                                <Link href={lead.url} className="after:absolute after:inset-0">{lead.title}</Link>
                                            </h3>
                                            {lead.excerpt && <p className="mt-4 line-clamp-5 leading-relaxed text-m">{lead.excerpt}</p>}
                                            <p className="mt-auto pt-4 text-xs text-m">{lead.reading_minutes} menit baca</p>
                                        </div>
                                    </article>
                                )}
                                <div className="divide-y divide-ln lg:col-span-5 lg:border-l lg:border-ln lg:pl-10">
                                    {side.map((p) => (
                                        <div key={p.id} className="py-5 first:pt-0 last:pb-0">
                                            <StoryRow post={p} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {rail.length > 0 && (
                                <div className="rail mt-12 border-t border-ln pt-10 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                                    {rail.map((p) => <StoryTile key={p.id} post={p} />)}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
