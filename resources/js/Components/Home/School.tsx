import Icon, { type IconName } from '@/Components/Icon';
import Poster from '@/Components/Site/Poster';
import SectionHead from '@/Components/Site/SectionHead';
import SmartLink from '@/Components/Site/SmartLink';
import { LEVEL_LABEL } from '@/lib/format';
import { isExternal } from '@/lib/site';
import type { HomeSectionData } from '@/types';
import { Link } from '@inertiajs/react';

type Cfg = Record<string, string | undefined>;

interface Service { title: string; description: string | null; url: string; icon: string | null }

/** A directory, not a card grid: services read as rows like a contents page. */
export function Services({ s }: { s: HomeSectionData<{ items: Service[] }> }) {
    return (
        <section aria-labelledby="services-title" className="bg-t py-14 sm:py-20">
            <div className="container-site grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <div className="lg:sticky lg:top-8">
                    <SectionHead id="services-title" kicker="Layanan" title={s.title} subtitle={s.subtitle} />
                    </div>
                </div>
                <ul className="divide-y divide-d/15 border-y border-d/15 lg:col-span-8">
                    {s.data.items.map((it) => {
                        const ext = isExternal(it.url);
                        return (
                            <li key={it.title}>
                                <SmartLink href={it.url} newTab={ext} className="group grid min-h-11 grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-4 hover:bg-w sm:px-3">
                                    <span className="flex h-10 w-10 items-center justify-center bg-w text-p">
                                        <Icon name={(it.icon as IconName) || 'link'} size={22} />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block font-semibold text-d group-hover:underline group-hover:decoration-a group-hover:decoration-2 group-hover:underline-offset-4">{it.title}</span>
                                        {it.description && <span className="mt-0.5 block text-sm text-m">{it.description}</span>}
                                    </span>
                                    <Icon name={ext ? 'external' : 'chevronRight'} size={18} className="text-m group-hover:text-p" />
                                    {ext && <span className="sr-only">(membuka situs lain)</span>}
                                </SmartLink>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

interface Achievement { title: string; holder: string | null; level: string | null; year: number | null; image: string | null; url: string | null }

/** Dark band: the one place the deep green fills the page, reserved for student achievements. */
export function Achievements({ s }: { s: HomeSectionData<{ items: Achievement[] }, Cfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="ach-title" className="on-dark bg-d py-14 text-white sm:py-20">
            <div className="container-site">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div className="max-w-2xl">
                        <p className="kicker mb-3">Prestasi</p>
                        <h2 id="ach-title" className="h-section text-white">{s.title}</h2>
                        {s.subtitle && <p className="mt-3 text-lg text-tl">{s.subtitle}</p>}
                    </div>
                    {c.more_label && c.more_url && (
                        <SmartLink href={c.more_url} className="link-more">
                            {c.more_label}
                            <Icon name="arrowRight" size={16} />
                        </SmartLink>
                    )}
                </div>
                <ol className="rail mt-10 sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                    {s.data.items.map((a) => (
                        <li key={a.title} className="story relative">
                            <Poster src={a.image} className="rounded-sm" />
                            <p className="mt-4 flex gap-3 text-xs font-semibold text-a">
                                {a.level && <span>{LEVEL_LABEL[a.level] ?? a.level}</span>}
                                {a.year && <span className="text-tl">{a.year}</span>}
                            </p>
                            <h3 className="story-title mt-1.5 font-serif text-lg font-semibold leading-snug text-white">
                                {a.url ? <Link href={a.url} className="after:absolute after:inset-0">{a.title}</Link> : a.title}
                            </h3>
                            {a.holder && <p className="mt-1.5 text-sm text-tl">{a.holder}</p>}
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

interface ProfileCfg { quote?: string; name?: string; role?: string; link_label?: string; link_url?: string; history_title?: string; history_link_label?: string; history_link_url?: string; timeline?: { year: string; text: string }[] }

/** Pull quote from the head of school, then the founding timeline as a ruled strip. */
export function Profile({ s }: { s: HomeSectionData<unknown, ProfileCfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="profile-title" className="py-14 sm:py-24">
            <div className="container-site">
                <div className="grid gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                        <p className="kicker">Profil</p>
                        <h2 id="profile-title" className="mt-3 font-serif text-xl font-semibold">{s.title}</h2>
                    </div>
                    <figure className="lg:col-span-9">
                        {c.quote && (
                            <blockquote className="font-serif text-2xl font-medium italic leading-snug text-d sm:text-[2.1rem] sm:leading-[1.3]">
                                <span aria-hidden="true" className="mr-1 text-a">“</span>{c.quote}
                            </blockquote>
                        )}
                        <figcaption className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                            <span>
                                <span className="block font-semibold text-d">{c.name}</span>
                                <span className="block text-sm text-m">{c.role}</span>
                            </span>
                            {c.link_label && c.link_url && <SmartLink href={c.link_url} className="link-more">{c.link_label}</SmartLink>}
                        </figcaption>
                    </figure>
                </div>

                {c.timeline && c.timeline.length > 0 && (
                    <div className="mt-16 border-t-2 border-d pt-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-4">
                            <h3 className="font-serif text-2xl font-semibold">{c.history_title}</h3>
                            {c.history_link_label && c.history_link_url && <SmartLink href={c.history_link_url} className="link-more">{c.history_link_label}</SmartLink>}
                        </div>
                        <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
                            {c.timeline.map((t) => (
                                <li key={t.year} className="border-t border-ln pt-4">
                                    <p className="font-serif text-3xl font-semibold text-p">{t.year}</p>
                                    <p className="mt-2 text-sm leading-relaxed text-m">{t.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </div>
        </section>
    );
}

interface Programs { unggulan: { title: string; slug: string; description: string | null }[]; bidang: { title: string; slug: string }[] }

/** Numbered like a magazine's table of contents; the numbers are list order, not rankings. */
export function ProgramsSection({ s }: { s: HomeSectionData<Programs, Cfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="programs-title" className="border-y border-ln py-14 sm:py-20">
            <div className="container-site">
                <SectionHead id="programs-title" kicker="Program" title={s.title} subtitle={s.subtitle} action={{ label: 'Semua program', url: '/program' }} />
                <h3 className="sr-only">{c.unggulan_title}</h3>
                <ol className="mt-10 grid border-t border-d/20 sm:grid-cols-2 lg:grid-cols-5">
                    {s.data.unggulan.map((p, i) => (
                        <li key={p.slug} className="border-b border-d/20 py-6 sm:pr-6 lg:border-b-0 lg:border-r lg:px-5 lg:first:pl-0 lg:last:border-r-0">
                            <p className="font-serif text-sm font-semibold text-m">{String(i + 1).padStart(2, '0')}</p>
                            <p className="mt-3 font-serif text-xl font-semibold leading-snug">
                                <Link href={`/program#${p.slug}`} className="hover:underline hover:decoration-a hover:decoration-2 hover:underline-offset-4">{p.title}</Link>
                            </p>
                            {p.description && <p className="mt-2 text-sm leading-relaxed text-m">{p.description}</p>}
                        </li>
                    ))}
                </ol>
                {s.data.bidang.length > 0 && (
                    <div className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3">
                        <h3 className="mr-3 font-sans text-sm font-semibold text-m">{c.bidang_title}</h3>
                        {s.data.bidang.map((b) => (
                            <Link key={b.slug} href={`/program#${b.slug}`} className="inline-flex min-h-11 items-center rounded-md border border-d/20 bg-w px-4 text-sm font-semibold text-d hover:border-p hover:text-p">
                                {b.title}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
