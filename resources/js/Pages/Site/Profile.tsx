import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';

type P = { title: string; slug: string; summary: string | null; body: string | null } | null;
interface Props { sambutan: P; profil: P; sejarah: P; head: { quote?: string; name?: string; role?: string; timeline?: { year: string; text: string }[] } }

/** One long read with a sticky contents list, like a feature article. */
export default function Profile({ sambutan, profil, sejarah, head }: Props) {
    const parts = [
        sambutan && { id: 'sambutan', ...sambutan },
        profil && { id: 'visi-misi', ...profil },
        sejarah && { id: 'sejarah', ...sejarah },
    ].filter(Boolean) as { id: string; title: string; summary: string | null; body: string | null }[];

    return (
        <PublicLayout title="Profil Madrasah">
            <PageHeader title="Profil MAN 2 Mojokerto" kicker="Profil" summary="Sambutan kepala madrasah, visi dan misi, serta perjalanan madrasah sejak 1948." crumbs={[{ label: 'Profil' }]} />
            <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-12">
                <nav aria-label="Isi halaman" className="lg:col-span-3">
                    <ol className="space-y-1 lg:sticky lg:top-6">
                        {parts.map((p, i) => (
                            <li key={p.id}>
                                <a href={`#${p.id}`} className="flex min-h-11 items-center gap-3 text-sm font-semibold text-d hover:text-p">
                                    <span className="font-serif text-m">{String(i + 1).padStart(2, '0')}</span>{p.title}
                                </a>
                            </li>
                        ))}
                        <li><Link href="/halaman/standar-pelayanan-publik" className="flex min-h-11 items-center gap-3 text-sm font-semibold text-d hover:text-p"><span className="font-serif text-m">{String(parts.length + 1).padStart(2, '0')}</span>Standar pelayanan</Link></li>
                    </ol>
                </nav>
                <div className="space-y-20 lg:col-span-9">
                    {parts.map((p) => (
                        <section key={p.id} id={p.id} aria-labelledby={`${p.id}-t`} className="scroll-mt-6">
                            <h2 id={`${p.id}-t`} className="h-section">{p.title}</h2>
                            {p.id === 'sambutan' && head.quote && (
                                <figure className="mt-8 max-w-[68ch] border-l-2 border-a pl-6">
                                    <blockquote className="font-serif text-xl italic leading-relaxed sm:text-2xl">{head.quote}</blockquote>
                                    <figcaption className="mt-3 text-sm"><span className="font-semibold">{head.name}</span>, <span className="text-m">{head.role}</span></figcaption>
                                </figure>
                            )}
                            {p.id === 'sejarah' && head.timeline && (
                                <ol className="mt-8 grid max-w-3xl gap-6 sm:grid-cols-3">
                                    {head.timeline.map((t) => (
                                        <li key={t.year} className="border-t-2 border-d pt-3">
                                            <p className="font-serif text-2xl font-semibold text-p">{t.year}</p>
                                            <p className="mt-1 text-sm text-m">{t.text}</p>
                                        </li>
                                    ))}
                                </ol>
                            )}
                            {p.body ? <div className="prose-article mt-8" dangerouslySetInnerHTML={{ __html: p.body }} /> : <p className="mt-6 text-m">[Isi belum tersedia]</p>}
                        </section>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}
