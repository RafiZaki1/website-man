import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';

type Item = { title: string; slug: string; description: string | null; url: string | null };

function List({ items, start = 1 }: { items: Item[]; start?: number }) {
    return (
        <ol className="divide-y divide-ln border-y border-ln">
            {items.map((p, i) => (
                <li key={p.slug} id={p.slug} className="grid scroll-mt-6 gap-2 py-7 sm:grid-cols-[5rem_1fr]">
                    <span className="font-serif text-3xl font-semibold text-a">{String(start + i).padStart(2, '0')}</span>
                    <div>
                        <h3 className="font-serif text-2xl font-semibold">{p.title}</h3>
                        <p className="mt-2 max-w-2xl leading-relaxed text-m">{p.description || '[Deskripsi program belum tersedia]'}</p>
                        {p.url && <a href={p.url} className="link-more mt-2">Selengkapnya tentang {p.title}</a>}
                    </div>
                </li>
            ))}
        </ol>
    );
}

export default function Programs({ unggulan, bidang }: { unggulan: Item[]; bidang: Item[] }) {
    return (
        <PublicLayout title="Program Madrasah" description="Program unggulan dan bidang kerja MAN 2 Mojokerto: madrasah berbasis ma'had, keterampilan, riset, digital, dan adiwiyata.">
            <PageHeader title="Program Madrasah" kicker="Program" summary="Program unggulan dan bidang kerja yang menggerakkan kegiatan MAN 2 Mojokerto." crumbs={[{ label: 'Program' }]} />
            <div className="container-site space-y-16 py-12 sm:py-16">
                <section id="unggulan" aria-labelledby="ung-t" className="scroll-mt-6">
                    <h2 id="ung-t" className="h-section mb-6">Program unggulan</h2>
                    {unggulan.length ? <List items={unggulan} /> : <p className="text-m">Belum ada program yang dipublikasikan.</p>}
                </section>
                <section id="bidang" aria-labelledby="bid-t" className="scroll-mt-6">
                    <h2 id="bid-t" className="h-section mb-6">Bidang</h2>
                    {bidang.length ? <List items={bidang} /> : <p className="text-m">Belum ada bidang yang dipublikasikan.</p>}
                </section>
            </div>
        </PublicLayout>
    );
}
