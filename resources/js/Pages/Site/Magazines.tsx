import Icon from '@/Components/Icon';
import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';

type Mag = { title: string; edition: string | null; cover: string | null; url: string | null; pdf: string | null };

export default function Magazines({ magazines }: { magazines: Mag[] }) {
    return (
        <PublicLayout title="Majalah FAST" description="Majalah FAST, terbitan siswa MAN 2 Mojokerto. Baca edisi-edisi yang sudah terbit secara daring.">
            <PageHeader title="Majalah FAST" kicker="Terbitan" summary="Majalah sekolah MAN 2 Mojokerto, dibaca langsung di peramban." crumbs={[{ label: 'Majalah' }]} />
            <div className="container-site py-12 sm:py-16">
                {magazines.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-ln bg-w p-8 text-m">Belum ada edisi yang diterbitkan.</p>
                ) : (
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
                        {magazines.map((m) => {
                            const href = m.url || m.pdf;
                            return (
                                <li key={m.title} className="story relative">
                                    <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-tl shadow-[6px_6px_0_var(--tl)]">
                                        {m.cover && <img src={m.cover} alt="" width={420} height={560} loading="lazy" className="h-full w-full object-cover" />}
                                    </div>
                                    <h2 className="story-title mt-4 font-serif text-xl font-semibold">
                                        {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">{m.title}</a> : m.title}
                                    </h2>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm text-m">{m.edition}{href && <><Icon name="external" size={14} /><span className="sr-only">(membuka situs lain)</span></>}</p>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </PublicLayout>
    );
}
