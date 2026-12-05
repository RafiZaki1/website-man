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
        <PublicLayout title="Ma'had Fazat" description="Ma'had Fazat, asrama santri MAN 2 Mojokerto: profil, kegiatan, dan informasi pendaftaran asrama.">
            <PageHeader title={section?.title ?? "Ma'had Fazat"} kicker="Asrama" summary={section?.subtitle} crumbs={[{ label: "Ma'had" }]}>
                {c.primary_label && c.primary_url && (
                    <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn-primary mt-8 px-6">
                        {c.primary_label} <Icon name="external" size={16} />
                    </SmartLink>
                )}
            </PageHeader>
            <div className="container-site space-y-16 py-12 sm:py-16">
                <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12">
                    <section aria-labelledby="about-t" className="lg:col-span-8">
                        <h2 id="about-t" className="h-section">Tentang ma'had</h2>
                        {page?.body ? <div className="prose-article mt-6" dangerouslySetInnerHTML={{ __html: page.body }} /> : <p className="mt-4 text-m">[Profil Ma'had belum tersedia]</p>}
                    </section>
                    {/* Side rail keeps the registration step in view while the profile is read. */}
                    <aside aria-labelledby="join-t" className="lg:col-span-4">
                        <div className="rounded-md border border-ln border-t-4 border-t-a bg-w p-7 lg:sticky lg:top-8">
                            <h2 id="join-t" className="font-serif text-2xl font-semibold">Ingin mondok di Fazat?</h2>
                            <p className="mt-2 leading-relaxed text-m">Formulir pendaftaran asrama santri tersedia secara daring.</p>
                            {c.primary_label && c.primary_url && (
                                <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn-primary mt-6 w-full">
                                    {c.primary_label} {isExternal(c.primary_url) && <Icon name="external" size={16} />}
                                </SmartLink>
                            )}
                            <ul className="mt-6 divide-y divide-ln border-t border-ln text-sm">
                                <li><SmartLink href="/program#unggulan" className="flex min-h-11 items-center justify-between font-semibold text-d hover:text-p">Program Madrasah Berbasis Ma'had <Icon name="chevronRight" size={16} /></SmartLink></li>
                                <li><SmartLink href="/galeri" className="flex min-h-11 items-center justify-between font-semibold text-d hover:text-p">Galeri kegiatan <Icon name="chevronRight" size={16} /></SmartLink></li>
                            </ul>
                        </div>
                    </aside>
                </div>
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
