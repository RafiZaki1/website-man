import Icon from '@/Components/Icon';
import SectionHead from '@/Components/Site/SectionHead';
import { StoryCompact, StoryFeature } from '@/Components/Site/StoryCard';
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
    const more = rest.slice(3, 7);
    const tab = s.data.tabs.find((t) => t.slug === active);

    return (
        <section aria-labelledby="news-title" className="py-10 sm:py-14">
            <div className="container-site">
                <SectionHead id="news-title" kicker="Berita & cerita" title={s.title} subtitle={s.subtitle} action={{ label: c.more_label, url: c.more_url }} />

                <div role="tablist" aria-label="Kategori berita" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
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
                            className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${active === t.slug ? 'border-p bg-p text-white' : 'border-ln bg-w text-d hover:border-p hover:text-p'}`}
                        >
                            {t.name}
                        </button>
                    ))}
                </div>

                <div id="news-panel" role="tabpanel" aria-labelledby={`tab-${active || 'latest'}`} className="pt-5">
                    {tab ? (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {tab.posts.map((p, i) => <StoryCompact key={p.id} post={p} index={i} />)}
                            </div>
                            <p className="mt-5">
                                <Link href={`/berita?kategori=${tab.slug}`} className="link-more">
                                    Semua kabar {tab.name.toLowerCase()}
                                    <Icon name="arrowRight" size={16} />
                                </Link>
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="grid gap-4 lg:grid-cols-12">
                                {lead && <div className="lg:col-span-7"><StoryFeature post={lead} /></div>}
                                <div className="grid content-start gap-4 lg:col-span-5">
                                    {side.map((p, i) => <StoryCompact key={p.id} post={p} index={i} />)}
                                </div>
                            </div>
                            {more.length > 0 && (
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    {more.map((p, i) => <StoryCompact key={p.id} post={p} index={i + 3} />)}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
