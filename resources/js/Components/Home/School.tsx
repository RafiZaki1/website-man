import Icon, { type IconName } from '@/Components/Icon';
import Khatam from '@/Components/Site/Khatam';
import SectionHead from '@/Components/Site/SectionHead';
import SmartLink from '@/Components/Site/SmartLink';
import { LEVEL_LABEL } from '@/lib/format';
import { isExternal, useSite } from '@/lib/site';
import type { HomeSectionData } from '@/types';
import { Link } from '@inertiajs/react';

type Cfg = Record<string, string | undefined>;

const TINTS = ['tint-1', 'tint-2', 'tint-4', 'tint-3'];

export interface Service { title: string; description: string | null; url: string; icon: string | null }

/** Service shortcuts as soft tiles: icon in a white square, name, one line of description. */
function ServiceTiles({ items, compact = false }: { items: Service[]; compact?: boolean }) {
    return (
        <ul className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
            {items.map((it, i) => {
                const ext = isExternal(it.url);
                return (
                    <li key={it.title} className={compact && items.length % 2 === 1 && i === items.length - 1 ? 'col-span-2' : undefined}>
                        <SmartLink href={it.url} newTab={ext}
                            className={`group flex h-full min-h-[7.5rem] flex-col rounded-2xl p-4 transition-shadow hover:shadow-md ${TINTS[i % TINTS.length]}`}>
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-w text-p shadow-sm">
                                <Icon name={(it.icon as IconName) || 'link'} size={20} />
                            </span>
                            <span className="mt-3 flex items-start gap-1 text-sm font-bold leading-snug text-d group-hover:text-p">
                                {it.title}
                                {ext && <Icon name="external" size={13} className="mt-0.5 shrink-0 text-m" />}
                            </span>
                            {it.description && <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-m">{it.description}</span>}
                            {ext && <span className="sr-only">(membuka situs lain)</span>}
                        </SmartLink>
                    </li>
                );
            })}
        </ul>
    );
}

export function Services({ s }: { s: HomeSectionData<{ items: Service[] }> }) {
    return (
        <section aria-labelledby="services-title" className="py-10 sm:py-14">
            <div className="container-site">
                <SectionHead id="services-title" kicker="Layanan" title={s.title} subtitle={s.subtitle} />
                <div className="mt-6"><ServiceTiles items={s.data.items} /></div>
            </div>
        </section>
    );
}

interface ProfileCfg { quote?: string; name?: string; role?: string; link_label?: string; link_url?: string; history_title?: string; history_link_label?: string; history_link_url?: string; timeline?: { year: string; text: string }[] }

function HeadPhoto({ name }: { name?: string }) {
    const { site } = useSite();
    const photo = typeof site.head_photo === 'string' ? site.head_photo : null;
    const logo = typeof site.logo === 'string' ? site.logo : null;
    return (
        <figure className="tint-4 relative h-full min-h-[18rem] overflow-hidden rounded-2xl">
            {photo ? (
                <img src={photo} alt={name ? `Foto ${name}` : ''} width={600} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
            ) : (
                <div className="absolute inset-0 flex items-center justify-center p-10">
                    <Khatam className="absolute h-64 w-64 text-p/20" strokeWidth={1.2} />
                    {logo && <img src={logo} alt="" width={160} height={160} loading="lazy" className="relative h-32 w-32 object-contain" />}
                </div>
            )}
            {name && (
                <figcaption className="absolute bottom-3 left-3 right-3">
                    <span className="inline-block rounded-full bg-p px-3 py-1 text-xs font-bold text-white">{name}</span>
                </figcaption>
            )}
        </figure>
    );
}

function Welcome({ c, title }: { c: ProfileCfg; title: string | null }) {
    return (
        <div className="tint-2 rounded-2xl p-6 sm:p-7">
            <p className="kicker">Sambutan</p>
            <h2 id="profile-title" className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl">{title}</h2>
            {c.quote && (
                <blockquote className="mt-4 text-[0.9375rem] leading-relaxed text-m">
                    <span aria-hidden="true" className="mr-0.5 font-bold text-p">“</span>{c.quote}<span aria-hidden="true" className="font-bold text-p">”</span>
                </blockquote>
            )}
            <p className="mt-5 text-sm">
                <span className="block font-bold text-d">{c.name}</span>
                <span className="block text-m">{c.role}</span>
            </p>
            {c.link_label && c.link_url && (
                <SmartLink href={c.link_url} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-ln bg-w px-4 text-xs font-bold text-p hover:border-p">
                    <Icon name="chat" size={16} />{c.link_label}
                </SmartLink>
            )}
        </div>
    );
}

function Timeline({ c }: { c: ProfileCfg }) {
    if (!c.timeline?.length) return null;
    return (
        <div className="mt-4 rounded-2xl border border-ln bg-w p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold">{c.history_title}</h3>
                {c.history_link_label && c.history_link_url && <SmartLink href={c.history_link_url} className="link-more">{c.history_link_label}<Icon name="arrowRight" size={14} /></SmartLink>}
            </div>
            <ol className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
                {c.timeline.map((t) => (
                    <li key={t.year} className="relative border-t-2 border-tl pt-3">
                        <span aria-hidden="true" className="absolute -top-[7px] left-0 h-3 w-3 rounded-full border-2 border-w bg-p" />
                        <p className="text-xl font-extrabold text-p">{t.year}</p>
                        <p className="mt-1 text-xs leading-relaxed text-m">{t.text}</p>
                    </li>
                ))}
            </ol>
        </div>
    );
}

/** Head of school: photo, welcome card, and (when given) the service tiles beside them, then the founding timeline. */
export function Profile({ s, services }: { s: HomeSectionData<unknown, ProfileCfg>; services?: Service[] }) {
    const c = s.config;
    const withServices = !!services?.length;
    return (
        <section aria-labelledby="profile-title" className="pt-4 sm:pt-5">
            <div className="container-site">
                <div className="grid gap-4 lg:grid-cols-12">
                    <div className={`grid gap-4 sm:grid-cols-[minmax(0,15rem)_1fr] ${withServices ? 'lg:col-span-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]' : 'lg:col-span-12 lg:grid-cols-[minmax(0,18rem)_1fr]'}`}>
                        <div className="hidden sm:block"><HeadPhoto name={c.name} /></div>
                        <Welcome c={c} title={s.title} />
                    </div>
                    {withServices && (
                        <div className="lg:col-span-5">
                            <h2 className="sr-only">Layanan utama</h2>
                            <ServiceTiles items={services!} compact />
                        </div>
                    )}
                </div>
                <Timeline c={c} />
            </div>
        </section>
    );
}

interface Achievement { title: string; holder: string | null; level: string | null; year: number | null; image: string | null; url: string | null }

function Level({ a }: { a: Achievement }) {
    return (
        <p className="flex flex-wrap items-center gap-2 text-xs text-m">
            {a.level && <span className="chip gap-1"><Icon name="trophy" size={12} />{LEVEL_LABEL[a.level] ?? a.level}</span>}
            {a.year && <span>{a.year}</span>}
        </p>
    );
}

/** "Proud together": the newest achievement large, the rest as tinted cards, closing with a link tile. */
export function Achievements({ s }: { s: HomeSectionData<{ items: Achievement[] }, Cfg> }) {
    const c = s.config;
    const [first, ...rest] = s.data.items;
    if (!first) return null;
    const title = (a: Achievement, cls: string) => (
        <h3 className={`story-title font-bold leading-snug text-d ${cls}`}>
            {a.url ? <Link href={a.url} className="after:absolute after:inset-0">{a.title}</Link> : a.title}
        </h3>
    );
    return (
        <section aria-labelledby="ach-title" className="bg-g py-10 sm:py-14">
            <div className="container-site">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="tint-3 flex h-11 w-11 items-center justify-center rounded-xl text-[#6b4f00]"><Icon name="trophy" size={22} /></span>
                        <div>
                            <p className="kicker">Prestasi</p>
                            <h2 id="ach-title" className="h-section">{s.title}</h2>
                        </div>
                    </div>
                    {c.more_label && c.more_url && (
                        <SmartLink href={c.more_url} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-a px-4 text-xs font-bold text-d hover:brightness-105">
                            {c.more_label}<Icon name="arrowRight" size={14} />
                        </SmartLink>
                    )}
                </div>
                {s.subtitle && <p className="mt-1.5 text-sm text-m sm:text-base">{s.subtitle}</p>}

                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    <article className="story tint-3 relative col-span-2 overflow-hidden rounded-2xl lg:row-span-2">
                        <div className="aspect-[4/3] overflow-hidden bg-tl">
                            {first.image && <img src={first.image} alt="" width={800} height={600} loading="lazy" className="h-full w-full object-cover object-top" />}
                        </div>
                        <div className="p-5 sm:p-6">
                            <Level a={first} />
                            {title(first, 'mt-2 text-lg sm:text-xl')}
                            {first.holder && <p className="mt-1.5 text-sm text-m">{first.holder}</p>}
                        </div>
                    </article>
                    {rest.map((a, i) => (
                        <article key={a.title} className={`story relative overflow-hidden rounded-2xl p-2.5 sm:p-3 ${TINTS[i % 3]}`}>
                            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-tl">
                                {a.image && <img src={a.image} alt="" width={480} height={360} loading="lazy" className="h-full w-full object-cover object-top" />}
                            </div>
                            <div className="px-1 pb-1 pt-3">
                                <Level a={a} />
                                {title(a, 'mt-1.5 line-clamp-3 text-sm')}
                                {a.holder && <p className="mt-1 line-clamp-1 text-xs text-m">{a.holder}</p>}
                            </div>
                        </article>
                    ))}
                    {c.more_url && (
                        <SmartLink href={c.more_url} className="on-dark group flex min-h-[10rem] flex-col justify-between rounded-2xl bg-p p-4 text-white hover:bg-d sm:p-5">
                            <span>
                                <span className="block text-xs font-bold uppercase tracking-[0.14em] text-a">Jelajahi</span>
                                <span className="mt-2 block text-lg font-extrabold leading-snug">Semua prestasi siswa</span>
                                <span className="mt-1.5 hidden text-sm text-white/85 sm:block">Liputan lengkap capaian akademik, seni, dan olahraga.</span>
                            </span>
                            <span className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-w text-p transition-transform group-hover:translate-x-1">
                                <Icon name="arrowRight" size={18} />
                            </span>
                        </SmartLink>
                    )}
                </div>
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
