import Icon from '@/Components/Icon';
import Khatam from '@/Components/Site/Khatam';
import SectionHead from '@/Components/Site/SectionHead';
import SmartLink from '@/Components/Site/SmartLink';
import { dateParts, formatDate } from '@/lib/format';
import { isExternal, useSite, waHref } from '@/lib/site';
import type { HomeSectionData } from '@/types';
import { useMemo, useState } from 'react';

type Cfg = Record<string, string | undefined>;

/** Integrity statement on primary green, public-service links grouped by their purpose on the right. */
export function Integrity({ s }: { s: HomeSectionData<{ services: { title: string; tag: string | null; url: string }[] }, Cfg> }) {
    const c = s.config;
    const groups = s.data.services.reduce<Record<string, typeof s.data.services>>((acc, it) => {
        (acc[it.tag || 'Lainnya'] ??= []).push(it);
        return acc;
    }, {});
    return (
        <section aria-labelledby="zi-title" className="py-10 sm:py-14">
            <div className="container-site grid gap-8 lg:grid-cols-12">
                <div className="on-dark flex flex-col rounded-2xl bg-p p-8 text-white sm:p-10 lg:col-span-5">
                    <Icon name="shield" size={36} className="text-a" />
                    <h2 id="zi-title" className="h-section mt-6 text-white">{s.title}</h2>
                    {s.subtitle && <p className="mt-4 text-lg leading-relaxed text-t">{s.subtitle}</p>}
                    {c.cta_label && c.cta_url && (
                        <SmartLink href={c.cta_url} className="link-more mt-8 self-start">
                            {c.cta_label}
                            <Icon name="arrowRight" size={16} />
                        </SmartLink>
                    )}
                </div>
                <div className="lg:col-span-7">
                    <h3 className="kicker font-sans">{c.services_title}</h3>
                    <div className="mt-6 grid gap-8 sm:grid-cols-3 sm:gap-6">
                        {Object.entries(groups).map(([tag, items]) => (
                            <div key={tag}>
                                <h4 className="border-b-2 border-tl pb-2 font-sans text-sm font-semibold">{tag}</h4>
                                <ul className="divide-y divide-ln">
                                    {items.map((it) => (
                                        <li key={it.title}>
                                            <SmartLink href={it.url} newTab={isExternal(it.url)} className="flex min-h-11 items-start justify-between gap-3 py-3 text-sm font-medium text-d hover:text-p">
                                                <span>{it.title}</span>
                                                {isExternal(it.url) && <Icon name="external" size={15} className="mt-0.5 shrink-0 text-m" aria-label="membuka situs lain" />}
                                            </SmartLink>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export function Mahad({ s }: { s: HomeSectionData<unknown, Cfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="mahad-title" className="container-site py-6 sm:py-8">
            <div className="tint-1 relative grid items-center gap-6 overflow-hidden rounded-3xl p-6 sm:p-10 lg:grid-cols-12">
                <Khatam className="absolute -bottom-24 -right-16 h-72 w-72 text-p/15" strokeWidth={1.4} />
                <div className="relative lg:col-span-7">
                    <p className="kicker">Asrama</p>
                    <h2 id="mahad-title" className="mt-2 text-3xl font-extrabold sm:text-4xl">{s.title}</h2>
                    {s.subtitle && <p className="mt-4 max-w-xl text-lg leading-relaxed text-m">{s.subtitle}</p>}
                </div>
                <div className="relative flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
                    {c.primary_label && c.primary_url && (
                        <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn-primary px-6">
                            {c.primary_label}
                            <Icon name="external" size={16} />
                        </SmartLink>
                    )}
                    {c.secondary_label && c.secondary_url && <SmartLink href={c.secondary_url} className="link-more">{c.secondary_label}</SmartLink>}
                </div>
            </div>
        </section>
    );
}

interface Gallery {
    albums: { title: string; slug: string; date: string | null; cover: string | null; photos_count: number }[];
    magazines: { title: string; edition: string | null; cover: string | null; url: string | null }[];
}

/** Albums as a contact sheet; the school magazine sits on its own shelf beside them. */
export function GallerySection({ s }: { s: HomeSectionData<Gallery, Cfg> }) {
    const c = s.config;
    const { albums, magazines } = s.data;
    return (
        <section aria-labelledby="gallery-title" className="py-10 sm:py-14">
            <div className="container-site grid gap-14 lg:grid-cols-12">
                {albums.length > 0 && (
                    <div className="lg:col-span-7">
                        <SectionHead id="gallery-title" kicker="Galeri" title={s.title} action={{ label: c.more_label, url: c.more_url }} />
                        <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6">
                            {albums.map((a) => (
                                <li key={a.slug} className="story relative">
                                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-tl">
                                        {a.cover && <img src={a.cover} alt="" width={640} height={480} loading="lazy" className="h-full w-full object-cover object-top" />}
                                    </div>
                                    <h3 className="story-title mt-3 font-serif text-base font-semibold leading-snug sm:text-lg">
                                        <SmartLink href={`/galeri#${a.slug}`} className="after:absolute after:inset-0">{a.title}</SmartLink>
                                    </h3>
                                    <p className="mt-1 text-xs text-m">{a.photos_count} foto{a.date && <> / {formatDate(a.date)}</>}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {magazines.length > 0 && (
                    <div className="lg:col-span-5 lg:border-l lg:border-ln lg:pl-12">
                        <div className="flex items-end justify-between gap-4">
                            <div>
                                <p className="kicker mb-3">Terbitan</p>
                                <h2 className="h-section">{c.magazine_title}</h2>
                            </div>
                            {c.magazine_more_label && c.magazine_more_url && <SmartLink href={c.magazine_more_url} className="link-more">{c.magazine_more_label}</SmartLink>}
                        </div>
                        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8">
                            {magazines.map((m) => (
                                <li key={m.title} className="story relative">
                                    <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-tl shadow-[0_1px_0_rgba(0,0,0,.08),6px_6px_0_var(--tl)]">
                                        {m.cover && <img src={m.cover} alt="" width={420} height={560} loading="lazy" className="h-full w-full object-cover" />}
                                    </div>
                                    <h3 className="story-title mt-3 font-serif text-base font-semibold">
                                        {m.url ? <SmartLink href={m.url} newTab={isExternal(m.url)} className="after:absolute after:inset-0">{m.title}</SmartLink> : m.title}
                                    </h3>
                                    {m.edition && <p className="text-xs text-m">{m.edition}</p>}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}

interface LibCat { name: string; slug: string; code: string | null; url: string | null }

/** A card catalogue: Dewey code on the left edge, filterable as you type. */
export function Library({ s }: { s: HomeSectionData<{ items: LibCat[] }, Cfg> }) {
    const c = s.config;
    const [q, setQ] = useState('');
    const items = useMemo(() => {
        const t = q.trim().toLowerCase();
        return t ? s.data.items.filter((i) => i.name.toLowerCase().includes(t) || (i.code ?? '').includes(t)) : s.data.items;
    }, [q, s.data.items]);

    return (
        <section aria-labelledby="lib-title" className="bg-g py-10 sm:py-14">
            <div className="container-site">
                <SectionHead
                    id="lib-title"
                    kicker="Perpustakaan"
                    title={s.title}
                    subtitle={s.subtitle}
                    action={{ label: c.about_label, url: c.about_url }}
                />
                <div className="mt-8 max-w-md">
                    <label htmlFor="lib-q" className="label">{c.search_label}</label>
                    <div className="relative mt-2">
                        <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-m" />
                        <input id="lib-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Contoh: sejarah, 500" className="field min-h-11 pl-10" />
                    </div>
                </div>
                <p className="sr-only" aria-live="polite">{items.length} kategori ditampilkan</p>
                {items.length ? (
                    <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {items.map((it) => (
                            <li key={it.slug}>
                                <SmartLink href={it.url || '/perpustakaan'} newTab={isExternal(it.url)} className="group flex min-h-14 items-stretch sm:min-h-[4.5rem] overflow-hidden rounded-2xl border border-ln bg-w hover:border-p">
                                    <span className="flex w-16 shrink-0 items-center justify-center border-r border-dashed border-ln font-serif text-lg font-semibold text-p">{it.code ?? '·'}</span>
                                    <span className="flex flex-1 items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-d group-hover:text-p">
                                        {it.name}
                                        {isExternal(it.url) && <Icon name="external" size={15} className="shrink-0 text-m" />}
                                    </span>
                                </SmartLink>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="mt-8 rounded-2xl border border-dashed border-ln bg-w p-6 text-m">
                        <p>{c.empty_text}</p>
                        <button type="button" onClick={() => setQ('')} className="link-more mt-2">Tampilkan semua kategori</button>
                    </div>
                )}
            </div>
        </section>
    );
}

interface StaffItem { name: string; position: string | null; subject: string | null; photo: string | null }

const initials = (name: string) => name.replace(/^(Drs?|Hj?|Ir|Dr)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export function StaffSection({ s }: { s: HomeSectionData<{ items: StaffItem[] }, Cfg> }) {
    const c = s.config;
    // With only the head listed, a four-column grid leaves a wide hole; sit the list beside the heading instead.
    const few = s.data.items.length < 3;
    return (
        <section aria-labelledby="staff-title" className="py-10 sm:py-14">
            <div className={few ? 'container-site grid items-center gap-8 lg:grid-cols-12' : 'container-site'}>
                <div className={few ? 'lg:col-span-6' : undefined}>
                    <SectionHead id="staff-title" kicker="Pendidik" title={s.title} action={few ? undefined : { label: c.more_label, url: c.more_url }} />
                </div>
                <div className={few ? 'lg:col-span-6' : undefined}>
                <ul className={few ? 'grid gap-6' : 'mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4'}>
                    {s.data.items.map((p) => (
                        <li key={p.name} className="flex items-center gap-4">
                            {p.photo ? (
                                <img src={p.photo} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 shrink-0 rounded-full object-cover" />
                            ) : (
                                <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-t font-serif text-xl font-semibold text-p">{initials(p.name)}</span>
                            )}
                            <span>
                                <span className="block font-semibold text-d">{p.name}</span>
                                <span className="block text-sm text-m">{[p.position, p.subject].filter(Boolean).join(', ')}</span>
                            </span>
                        </li>
                    ))}
                </ul>
                {few && c.empty_text && <p className="mt-6 border-l-2 border-a pl-4 text-m">{c.empty_text}</p>}
                {few && c.more_label && c.more_url && (
                    <p className="mt-4">
                        <SmartLink href={c.more_url} className="link-more">{c.more_label}<Icon name="arrowRight" size={16} /></SmartLink>
                    </p>
                )}
                </div>
            </div>
        </section>
    );
}

interface Alumnus { name: string; graduation_year: number | null; current: string | null; quote: string | null }

export function AlumniSection({ s }: { s: HomeSectionData<{ items: Alumnus[] }, Cfg> }) {
    const c = s.config;
    return (
        <section aria-labelledby="alumni-title" className="py-10 sm:py-14">
            <div className="container-site">
                <SectionHead id="alumni-title" kicker="Alumni" title={s.title} action={{ label: c.more_label, url: c.more_url }} />
                <ul className="mt-8 grid gap-8 lg:grid-cols-3">
                    {s.data.items.map((a) => (
                        <li key={a.name} className="border-t-2 border-tl pt-5">
                            {a.quote && <p className="text-base leading-relaxed text-d">{a.quote}</p>}
                            <p className="mt-4 font-semibold">{a.name}</p>
                            <p className="text-sm text-m">{[a.graduation_year && `Lulus ${a.graduation_year}`, a.current].filter(Boolean).join(', ')}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

interface Ev { title: string; location: string | null; all_day: boolean; starts_at: string; ends_at: string | null }

function EventRow({ e, muted = false }: { e: Ev; muted?: boolean }) {
    const d = dateParts(e.starts_at);
    return (
        <li className="grid grid-cols-[4rem_1fr] gap-4 py-4">
            <span className={`text-center ${muted ? 'text-m' : 'text-p'}`}>
                <span className="block font-serif text-3xl font-semibold leading-none">{d.day}</span>
                <span className="mt-1 block text-xs font-semibold">{d.month} {d.year}</span>
            </span>
            <span>
                <span className="block font-semibold text-d">{e.title}</span>
                {e.location && <span className="mt-0.5 flex items-center gap-1.5 text-sm text-m"><Icon name="mapPin" size={14} />{e.location}</span>}
            </span>
        </li>
    );
}

export function Agenda({ s }: { s: HomeSectionData<{ upcoming: Ev[]; past: Ev[] }, Cfg> }) {
    const c = s.config;
    const { text } = useSite();
    const wa = text('whatsapp');
    return (
        <section aria-labelledby="agenda-title" className="bg-g py-10 sm:py-14">
            <div className="container-site grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <SectionHead id="agenda-title" kicker="Agenda" title={s.title} />
                    {s.data.upcoming.length ? (
                        <ul className="mt-6 divide-y divide-ln border-y border-ln">{s.data.upcoming.map((e) => <EventRow key={e.title + e.starts_at} e={e} />)}</ul>
                    ) : (
                        <>
                            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-w px-5 py-4 text-d">
                                <Icon name="calendar" className="shrink-0 text-p" />
                                <p className="font-semibold">{c.empty_text}</p>
                            </div>
                            {s.data.past.length > 0 && (
                                <>
                                    <h3 className="mt-8 font-sans text-sm font-semibold text-m">{c.past_label}</h3>
                                    <ul className="mt-2 divide-y divide-ln border-y border-ln">{s.data.past.map((e) => <EventRow key={e.title + e.starts_at} e={e} muted />)}</ul>
                                </>
                            )}
                        </>
                    )}
                </div>
                {wa && (
                    <aside aria-labelledby="contact-title" className="self-start rounded-md border border-ln border-t-4 border-t-a bg-w p-8 lg:col-span-4 lg:col-start-9">
                        <Icon name="whatsapp" size={32} className="text-p" />
                        <h3 id="contact-title" className="mt-4 font-serif text-2xl font-semibold">{c.contact_title}</h3>
                        <p className="mt-2 leading-relaxed text-m">{c.contact_text}</p>
                        <a href={waHref(wa)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 w-full">{c.contact_label}</a>
                    </aside>
                )}
            </div>
        </section>
    );
}
