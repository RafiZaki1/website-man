import Khatam from '@/Components/Site/Khatam';
import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import { useSite } from '@/lib/site';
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
    const { site } = useSite();
    const photo = typeof site.head_photo === 'string' ? site.head_photo : null;

    return (
        <PublicLayout title="Profil Madrasah" description="Profil MAN 2 Mojokerto: sambutan kepala madrasah, visi dan misi, serta sejarah madrasah di bawah Kementerian Agama Kabupaten Mojokerto.">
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
                            {p.id === 'sejarah' && head.timeline && (
                                <ol className="mt-8 grid max-w-3xl gap-6 sm:grid-cols-3">
                                    {head.timeline.map((t) => (
                                        <li key={t.year} className="border-t-2 border-tl pt-3">
                                            <p className="font-serif text-2xl font-semibold text-p">{t.year}</p>
                                            <p className="mt-1 text-sm text-m">{t.text}</p>
                                        </li>
                                    ))}
                                </ol>
                            )}
                            {p.id === 'sambutan' ? (
                                <Letter body={p.body} head={head} photo={photo} />
                            ) : p.body ? (
                                <div className="prose-article prose-reading mt-8" dangerouslySetInnerHTML={{ __html: p.body }} />
                            ) : (
                                <p className="mt-6 text-m">[Isi belum tersedia]</p>
                            )}
                        </section>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}

/** The head's welcome set as a signed letter: portrait card beside it, the quote as its opening line. */
function Letter({ body, head, photo }: { body: string | null; head: Props['head']; photo: string | null }) {
    return (
        <div className="mt-8 grid gap-8 md:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[15rem_minmax(0,1fr)]">
            <aside className="md:sticky md:top-6 md:self-start">
                <div className="relative mx-auto w-48 md:w-full">
                    <div aria-hidden="true" className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[1.75rem] border-2 border-a/80" />
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-p">
                        {photo ? (
                            <img src={photo} alt={head.name ? `Foto ${head.name}` : ''} width={480} height={600} className="h-full w-full object-cover object-top" />
                        ) : (
                            <Khatam className="absolute inset-0 m-auto h-3/4 w-3/4 text-white/20" />
                        )}
                    </div>
                </div>
                {head.name && (
                    <p className="mt-6 text-center md:text-left">
                        <span className="block font-extrabold leading-snug text-d">{head.name}</span>
                        <span className="mt-0.5 block text-sm text-m">{head.role}</span>
                    </p>
                )}
            </aside>

            <article className="min-w-0">
                {head.quote && (
                    <figure className="relative overflow-hidden rounded-3xl bg-t px-6 pb-6 pt-10 sm:px-8">
                        <span aria-hidden="true" className="absolute left-5 top-1 text-[4.5rem] font-extrabold leading-none text-p/25">“</span>
                        <blockquote className="relative text-lg font-bold leading-snug text-d sm:text-xl">{head.quote}</blockquote>
                    </figure>
                )}
                {body ? <div className="prose-article prose-reading letter mt-8" dangerouslySetInnerHTML={{ __html: body }} /> : <p className="mt-6 text-m">[Isi belum tersedia]</p>}
                {head.name && (
                    <p className="mt-10 border-t border-ln pt-6 text-d">
                        <span className="block text-m">Salam hangat,</span>
                        <span className="mt-2 block text-lg font-extrabold">{head.name}</span>
                        <span className="block text-sm text-m">{head.role}</span>
                    </p>
                )}
            </article>
        </div>
    );
}
