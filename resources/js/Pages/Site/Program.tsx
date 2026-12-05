import Icon, { type IconName } from '@/Components/Icon';
import ArticleBody, { useArticle } from '@/Components/Site/ArticleBody';
import PageHeader from '@/Components/Site/PageHeader';
import SmartLink from '@/Components/Site/SmartLink';
import { StoryTile } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { isExternal } from '@/lib/site';
import type { PostCard } from '@/types';
import { Link } from '@inertiajs/react';

interface Props {
    program: { title: string; type: string; summary: string | null; body: string | null; icon: string | null; image: string | null; url: string | null };
    related: PostCard[];
    others: { title: string; slug: string }[];
}

export default function ProgramShow({ program, related, others }: Props) {
    const body = useArticle(program.body);
    const kind = program.type === 'bidang' ? 'Bidang' : 'Program unggulan';
    return (
        <PublicLayout title={program.title} description={program.summary || program.body || `${kind} ${program.title} di MAN 2 Mojokerto dan berita kegiatan yang terkait dengannya.`} image={program.image}>
            <PageHeader title={program.title} kicker={kind} summary={program.summary} crumbs={[{ label: 'Program', href: '/program' }, { label: program.title }]} />
            <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
                <div className="min-w-0 space-y-12">
                    {program.image && <img src={program.image} alt="" width={1200} height={675} className="w-full max-w-4xl rounded-2xl" />}
                    {body.html && <ArticleBody html={body.html} />}
                    {program.url && <SmartLink href={program.url} newTab={isExternal(program.url)} className="link-more">Tautan {program.title}<Icon name="arrowRight" size={14} /></SmartLink>}
                    {related.length > 0 && (
                        <section aria-labelledby="rel-t">
                            <h2 id="rel-t" className="h-section">Berita terkait</h2>
                            <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{related.map((p) => <StoryTile key={p.id} post={p} />)}</div>
                        </section>
                    )}
                </div>
                <aside aria-labelledby="oth-t" className="lg:sticky lg:top-6 lg:self-start">
                    <div className="rounded-2xl border border-ln p-5">
                        <h2 id="oth-t" className="flex items-center gap-2 text-sm font-bold text-d">
                            <Icon name={(program.icon as IconName) || 'grid'} size={16} className="text-p" />Program lainnya
                        </h2>
                        <ul className="mt-3 space-y-1">
                            {others.map((o) => (
                                <li key={o.slug}><Link href={`/program#${o.slug}`} className="flex min-h-9 items-center text-sm text-m hover:text-p">{o.title}</Link></li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </PublicLayout>
    );
}
