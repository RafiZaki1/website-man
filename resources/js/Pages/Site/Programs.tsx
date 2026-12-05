import Icon, { type IconName } from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import SmartLink from '@/Components/Site/SmartLink';
import PublicLayout from '@/Layouts/PublicLayout';
import { isExternal } from '@/lib/site';
import { Link } from '@inertiajs/react';

type Item = { title: string; slug: string; summary: string | null; icon: string | null; url: string | null; has_page: boolean };

function List({ items }: { items: Item[] }) {
    return (
        <ol className="divide-y divide-ln border-y border-ln">
            {items.map((p, i) => (
                <li key={p.slug} id={p.slug} className="grid scroll-mt-6 grid-cols-[3rem_1fr] items-start gap-4 py-7 sm:grid-cols-[5rem_3rem_1fr]">
                    {/* Decorative order number; the list itself already carries the order for assistive technology. */}
                    <span aria-hidden="true" className="hidden font-serif text-4xl font-semibold leading-none text-a sm:block">{String(i + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-tl text-p">
                        <Icon name={(p.icon as IconName) || 'grid'} size={22} />
                    </span>
                    <div>
                        <h3 className="font-serif text-2xl font-semibold">
                            {p.has_page ? <Link href={`/program/${p.slug}`} className="hover:text-p hover:underline">{p.title}</Link> : p.title}
                        </h3>
                        {p.summary && <p className="mt-2 max-w-2xl leading-relaxed text-m">{p.summary}</p>}
                        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                            {p.has_page && <Link href={`/program/${p.slug}`} className="link-more">Lihat program dan berita terkait<Icon name="arrowRight" size={14} /></Link>}
                            {p.url && <SmartLink href={p.url} newTab={isExternal(p.url)} className="link-more">Tautan {p.title}</SmartLink>}
                        </div>
                    </div>
                </li>
            ))}
        </ol>
    );
}

export default function Programs({ unggulan, bidang }: { unggulan: Item[]; bidang: Item[] }) {
    return (
        <PublicLayout title="Program Madrasah" description="Program unggulan dan bidang kerja MAN 2 Mojokerto: madrasah berbasis ma'had, keterampilan, riset, digital, dan adiwiyata, beserta berita kegiatannya.">
            <PageHeader title="Program Madrasah" kicker="Program" summary="Program unggulan dan bidang kerja yang menggerakkan kegiatan MAN 2 Mojokerto." crumbs={[{ label: 'Program' }]} />
            <div className="container-site space-y-16 py-12 sm:py-16">
                {unggulan.length > 0 && (
                    <section id="unggulan" aria-labelledby="ung-t" className="scroll-mt-6">
                        <h2 id="ung-t" className="h-section mb-6">Program unggulan</h2>
                        <List items={unggulan} />
                    </section>
                )}
                {bidang.length > 0 && (
                    <section id="bidang" aria-labelledby="bid-t" className="scroll-mt-6">
                        <h2 id="bid-t" className="h-section mb-6">Bidang</h2>
                        <List items={bidang} />
                    </section>
                )}
                {!unggulan.length && !bidang.length && <p className="text-m">Belum ada program yang dipublikasikan.</p>}
            </div>
        </PublicLayout>
    );
}
