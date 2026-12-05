import Icon from '@/Components/Icon';
import ArticleBody, { useArticle } from '@/Components/Site/ArticleBody';
import PageHeader from '@/Components/Site/PageHeader';
import ReadingProgress from '@/Components/Site/ReadingProgress';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import { useRef } from 'react';

interface Props {
    page: { title: string; slug: string; summary: string | null; body: string | null; meta_description: string | null; image: string | null };
    others: { title: string; slug: string }[];
    timeline: { year: string; text: string }[];
}

/** A stored page as a long read: lead paragraph, contents and related pages beside it, timeline for the history page. */
export default function SitePage({ page, others = [], timeline = [] }: Props) {
    const body = useArticle(page.body);
    const readRef = useRef<HTMLDivElement>(null);
    const minutes = Math.max(1, Math.round(body.words / 200));

    return (
        <PublicLayout title={page.title} description={page.meta_description ?? page.summary ?? undefined}>
            <ReadingProgress target={readRef} />
            <PageHeader title={page.title} summary={page.summary} crumbs={[{ label: page.title }]}>
                {body.words > 0 && (
                    <p className="mt-6 flex items-center gap-1.5 text-sm text-m"><Icon name="book" size={16} className="text-p" />{minutes} menit baca</p>
                )}
            </PageHeader>

            <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
                <div ref={readRef} className="min-w-0">
                    {page.image && <img src={page.image} alt="" width={1200} height={675} className="mb-10 w-full max-w-4xl rounded-2xl" />}

                    {timeline.length > 0 && (
                        <section aria-labelledby="timeline-title" className="mb-10 max-w-[68ch]">
                            <h2 id="timeline-title" className="text-xs font-bold uppercase tracking-[0.14em] text-p">Sekilas perjalanan</h2>
                            <ol className="relative mt-5 space-y-5 border-l-2 border-tl pl-6">
                                {timeline.map((t) => (
                                    <li key={t.year} className="relative">
                                        <span aria-hidden="true" className="absolute -left-[1.95rem] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-w bg-p ring-2 ring-tl" />
                                        <p className="text-lg font-extrabold leading-none text-p">{t.year}</p>
                                        <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-d/85">{t.text}</p>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}
                    {timeline.length > 0 && <h2 className="mb-5 border-t border-ln pt-8 text-xs font-bold uppercase tracking-[0.14em] text-p">Kisah lengkap</h2>}

                    {body.html ? <ArticleBody html={body.html} /> : <p className="text-m">[Isi halaman belum tersedia]</p>}
                </div>

                <aside aria-label="Navigasi halaman" className="space-y-8 lg:sticky lg:top-6 lg:self-start">
                    {body.headings.length > 1 && (
                        <nav aria-labelledby="toc-title" className="rounded-2xl border border-ln p-5">
                            <h2 id="toc-title" className="text-sm font-bold text-d">Di halaman ini</h2>
                            <ol className="mt-3 space-y-1">
                                {body.headings.map((h) => (
                                    <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
                                        <a href={`#${h.id}`} className="flex min-h-9 items-center text-sm text-m hover:text-p">{h.text}</a>
                                    </li>
                                ))}
                            </ol>
                        </nav>
                    )}
                    {others.length > 0 && (
                        <nav aria-labelledby="others-title" className="rounded-2xl bg-g p-5 ring-1 ring-ln">
                            <h2 id="others-title" className="text-sm font-bold text-d">Halaman lainnya</h2>
                            <ul className="mt-3 divide-y divide-ln">
                                {others.map((o) => (
                                    <li key={o.slug}>
                                        <Link href={o.slug === 'sambutan' ? '/profil#sambutan' : `/halaman/${o.slug}`}
                                            className="group flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-semibold text-d hover:text-p">
                                            {o.title}
                                            <Icon name="arrowRight" size={16} className="shrink-0 text-m transition-transform group-hover:translate-x-0.5 group-hover:text-p" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
                </aside>
            </div>
        </PublicLayout>
    );
}
