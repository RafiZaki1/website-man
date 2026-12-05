import Icon, { type IconName } from '@/Components/Icon';
import Khatam from '@/Components/Site/Khatam';
import Rail from '@/Components/Site/Rail';
import SectionHead from '@/Components/Site/SectionHead';
import SmartLink from '@/Components/Site/SmartLink';
import { LEVEL_LABEL } from '@/lib/format';
import { isExternal, useSite } from '@/lib/site';
import type { HomeSectionData } from '@/types';
import { Link } from '@inertiajs/react';

type Cfg = Record<string, string | undefined>;

export interface Service { title: string; description: string | null; url: string; icon: string | null }

/** Quick access as a dock: one row of icon buttons on desktop, an app-style grid of four on phones. */
export function Services({ s }: { s: HomeSectionData<{ items: Service[] }> }) {
    const items = s.data.items;
    return (
        <section aria-labelledby="services-title" className="container-site">
            <div className="rounded-3xl border border-ln bg-w p-4 shadow-[0_20px_40px_-28px_rgba(6,47,38,0.35)] sm:p-6">
                <div className="mb-4 flex items-baseline justify-between gap-3 px-1">
                    <h2 id="services-title" className="text-base font-extrabold sm:text-lg">{s.title || 'Akses cepat'}</h2>
                    {s.subtitle && <p className="hidden text-sm text-m md:block">{s.subtitle}</p>}
                </div>
                <ul className={`grid grid-cols-4 gap-x-1 gap-y-4 sm:grid-cols-4 ${items.length > 6 ? 'lg:grid-cols-7' : 'lg:grid-cols-6'} lg:gap-2`}>
                    {items.map((it) => {
                        const ext = isExternal(it.url);
                        return (
                            <li key={it.title}>
                                <SmartLink href={it.url} newTab={ext}
                                    className="group flex h-full flex-col items-center gap-2 rounded-2xl p-1.5 text-center transition-colors hover:bg-t sm:p-3">
                                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-t text-p transition-colors group-hover:bg-p group-hover:text-white sm:h-14 sm:w-14">
                                        <Icon name={(it.icon as IconName) || 'link'} size={24} />
                                    </span>
                                    <span className="text-[0.75rem] font-bold leading-tight text-d sm:text-sm">
                                        {it.title}
                                        {ext && <span className="sr-only"> (membuka situs lain)</span>}
                                    </span>
                                    {it.description && <span className="hidden text-xs leading-snug text-m lg:line-clamp-2">{it.description}</span>}
                                </SmartLink>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

interface ProfileCfg { quote?: string; name?: string; role?: string; link_label?: string; link_url?: string; history_title?: string; history_link_label?: string; history_link_url?: string; timeline?: { year: string; text: string }[] }

/** Head of school's welcome as a full-width green band: portrait, the quote set large, then the founding timeline. */
export function Profile({ s }: { s: HomeSectionData<unknown, ProfileCfg> }) {
    const c = s.config;
    const { site } = useSite();
    const photo = typeof site.head_photo === 'string' ? site.head_photo : null;
    const logo = typeof site.logo === 'string' ? site.logo : null;
    return (
        <section aria-labelledby="profile-title" className="on-dark relative isolate overflow-hidden bg-d py-14 text-white sm:py-20">
            <Khatam className="absolute -right-32 -top-32 -z-10 h-[34rem] w-[34rem] text-white/[0.05]" strokeWidth={0.6} />
            <Khatam className="absolute -bottom-24 left-[30%] -z-10 h-64 w-64 text-a/10" strokeWidth={1} />
            <div className="container-site">
                <div className="grid items-center gap-10 lg:grid-cols-12">
                    <div className="flex justify-center lg:col-span-4">
                        <div className={`relative ${photo ? 'w-56 sm:w-72' : 'w-40 sm:w-72'}`}>
                            <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-[2rem] border-2 border-a/70" />
                            <div className={`relative overflow-hidden rounded-[2rem] bg-p ${photo ? 'aspect-[4/5]' : 'aspect-square sm:aspect-[4/5]'}`}>
                                {photo ? (
                                    <img src={photo} alt={c.name ? `Foto ${c.name}` : ''} width={480} height={600} loading="lazy" className="h-full w-full object-cover object-top" />
                                ) : (
                                    <span className="flex h-full items-center justify-center">
                                        <Khatam className="absolute h-56 w-56 text-white/15" strokeWidth={1} />
                                        {logo && <img src={logo} alt="" width={140} height={140} loading="lazy" className="relative h-28 w-28 rounded-full bg-white object-contain p-2" />}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <figure className="lg:col-span-8">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-a">{s.title}</p>
                        <h2 id="profile-title" className="sr-only">{s.title}</h2>
                        {c.quote && (
                            <blockquote className="relative mt-10">
                                <span aria-hidden="true" className="absolute -left-1 -top-12 text-[5rem] font-extrabold leading-none text-a/50 sm:-left-3">“</span>
                                <p className="relative text-xl font-bold leading-snug text-white sm:text-[1.875rem] sm:leading-[1.3]">{c.quote}</p>
                            </blockquote>
                        )}
                        <figcaption className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                            <span className="border-l-4 border-a pl-4">
                                <span className="block font-bold text-white">{c.name}</span>
                                <span className="block text-sm text-white/80">{c.role}</span>
                            </span>
                            {c.link_label && c.link_url && <SmartLink href={c.link_url} className="btn-ghost-light">{c.link_label}<Icon name="arrowRight" size={16} /></SmartLink>}
                        </figcaption>
                    </figure>
                </div>

                {c.timeline && c.timeline.length > 0 && (
                    <div className="mt-14 border-t border-white/15 pt-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-extrabold text-white">{c.history_title}</h3>
                            {c.history_link_label && c.history_link_url && <SmartLink href={c.history_link_url} className="link-more">{c.history_link_label}<Icon name="arrowRight" size={14} /></SmartLink>}
                        </div>
                        <ol className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
                            {c.timeline.map((t) => (
                                <li key={t.year}>
                                    <p className="text-2xl font-extrabold text-a">{t.year}</p>
                                    <p className="mt-1 text-sm leading-relaxed text-white/80">{t.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </div>
        </section>
    );
}

interface Achievement { title: string; holder: string | null; level: string | null; year: number | null; image: string | null; url: string | null }

/** Achievements as a poster rail, each poster carrying its level as a ribbon. */
export function Achievements({ s }: { s: HomeSectionData<{ items: Achievement[] }, Cfg> }) {
    const c = s.config;
    if (!s.data.items.length) return null;
    return (
        <section aria-labelledby="ach-title" className="py-12 sm:py-16">
            <div className="container-site">
                <Rail label="Prestasi siswa" head={
                    <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
                        <SectionHead id="ach-title" kicker="Prestasi" title={s.title} subtitle={s.subtitle} />
                        {c.more_label && c.more_url && <SmartLink href={c.more_url} className="link-more">{c.more_label}<Icon name="arrowRight" size={14} /></SmartLink>}
                    </div>
                }>
                    {s.data.items.map((a) => (
                        <article key={a.title} className="story relative">
                            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-tl">
                                {a.image && <img src={a.image} alt="" width={480} height={600} loading="lazy" className="h-full w-full object-cover" />}
                                {a.level && (
                                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-a px-2.5 py-1 text-[0.6875rem] font-extrabold text-d shadow">
                                        <Icon name="trophy" size={12} strokeWidth={2.2} />{LEVEL_LABEL[a.level] ?? a.level}
                                    </span>
                                )}
                            </div>
                            <h3 className="story-title mt-3 line-clamp-2 text-base font-bold leading-snug text-d">
                                {a.url ? <Link href={a.url} className="after:absolute after:inset-0">{a.title}</Link> : a.title}
                            </h3>
                            <p className="mt-1 line-clamp-1 text-sm text-m">{[a.holder, a.year].filter(Boolean).join(' · ')}</p>
                        </article>
                    ))}
                </Rail>
            </div>
        </section>
    );
}

interface Programs { unggulan: { title: string; slug: string; description: string | null }[]; bidang: { title: string; slug: string }[] }

export function ProgramsSection({ s }: { s: HomeSectionData<Programs, Cfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="programs-title" className="py-10 sm:py-14">
            <div className="container-site">
                <SectionHead id="programs-title" kicker="Program" title={s.title} subtitle={s.subtitle} action={{ label: 'Semua program', url: '/program' }} />
                <h3 className="sr-only">{c.unggulan_title}</h3>
                <ol className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
                    {s.data.unggulan.map((p, i) => (
                        <li key={p.slug} className="story relative flex flex-col rounded-2xl border border-ln bg-w p-4 transition-shadow last:odd:col-span-2 hover:shadow-md sm:p-5 lg:last:odd:col-span-1">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-t text-sm font-extrabold text-p">{String(i + 1).padStart(2, '0')}</span>
                            <p className="story-title mt-3 font-bold leading-snug text-d">
                                <Link href={`/program#${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
                            </p>
                            {p.description && <p className="mt-1.5 text-sm leading-relaxed text-m">{p.description}</p>}
                        </li>
                    ))}
                </ol>
                {s.data.bidang.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <h3 className="mr-2 text-sm font-bold text-m">{c.bidang_title}</h3>
                        {s.data.bidang.map((b) => (
                            <Link key={b.slug} href={`/program#${b.slug}`} className="inline-flex min-h-10 items-center rounded-full bg-t px-4 text-sm font-semibold text-p hover:bg-tl">
                                {b.title}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
