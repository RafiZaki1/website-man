import Icon from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import SmartLink from '@/Components/Site/SmartLink';
import { StoryTile } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { isExternal } from '@/lib/site';
import type { PostCard } from '@/types';

interface Props {
    page: { title: string; summary: string | null; body: string | null } | null;
    section: { title: string | null; subtitle: string | null; config: Record<string, string> | null } | null;
    posts: PostCard[];
}

export default function Mahad({ page, section, posts }: Props) {
    const c = section?.config ?? {};
    return (
        <PublicLayout title="Ma'had Fazat">
            <PageHeader title={section?.title ?? "Ma'had Fazat"} kicker="Asrama" summary={section?.subtitle} crumbs={[{ label: "Ma'had" }]}>
                {c.primary_label && c.primary_url && (
                    <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn-primary mt-8 px-6">
                        {c.primary_label} <Icon name="external" size={16} />
                    </SmartLink>
                )}
            </PageHeader>
            <div className="container-site space-y-16 py-12 sm:py-16">
                <section aria-labelledby="about-t">
                    <h2 id="about-t" className="h-section">{page?.title ?? "Tentang Ma'had"}</h2>
                    {page?.body ? <div className="prose-article mt-6" dangerouslySetInnerHTML={{ __html: page.body }} /> : <p className="mt-4 text-m">[Profil Ma'had belum tersedia]</p>}
                </section>
                <section aria-labelledby="news-t">
                    <h2 id="news-t" className="h-section">Kabar Ma'had</h2>
                    {posts.length ? (
                        <div className="rail mt-8 sm:grid sm:grid-cols-3 sm:gap-6">{posts.map((p) => <StoryTile key={p.id} post={p} />)}</div>
                    ) : (
                        <p className="mt-4 text-m">Belum ada kabar dari Ma'had. Lihat <SmartLink href="/berita" className="font-semibold text-p underline underline-offset-4">semua berita madrasah</SmartLink>.</p>
                    )}
                </section>
            </div>
        </PublicLayout>
    );
}
