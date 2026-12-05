import Icon from '@/Components/Icon';
import Khatam from '@/Components/Site/Khatam';
import Poster from '@/Components/Site/Poster';
import SmartLink from '@/Components/Site/SmartLink';
import { formatDate } from '@/lib/format';
import { isExternal, useSite } from '@/lib/site';
import type { HomeSectionData, PostCard } from '@/types';
import { Link } from '@inertiajs/react';

type Cfg = Record<string, string | undefined>;

export function AnnouncementBar({ s }: { s: HomeSectionData<{ title: string; body: string | null; url: string | null; url_label: string | null }> }) {
    const a = s.data;
    return (
        <div className="container-site pt-4 sm:pt-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-tl bg-t px-4 py-2.5 text-sm sm:px-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-p px-2.5 py-0.5 text-xs font-bold text-white">
                    <Icon name="alert" size={14} />
                    Pengumuman
                </span>
                <p className="min-w-0 font-semibold text-d">{a.title}</p>
                {a.body && <p className="hidden min-w-0 truncate text-m 2xl:block">{a.body}</p>}
                {a.url && (
                    <SmartLink href={a.url} newTab={isExternal(a.url)} className="inline-flex min-h-10 items-center gap-1.5 font-bold text-p hover:underline sm:ml-auto">
                        {a.url_label || 'Lihat'}
                        <Icon name="arrowRight" size={16} />
                    </SmartLink>
                )}
            </div>
        </div>
    );
}

/** Welcome banner: a big rounded panel (school photo when uploaded, brand green otherwise) with the featured story beside it. */
export function Hero({ s }: { s: HomeSectionData<{ cover: PostCard | null }, Cfg> }) {
    const c = s.config;
    const cover = s.data.cover;
    const { site } = useSite();
    const photo = typeof site.hero_image === 'string' ? site.hero_image : null;
    return (
        <section aria-labelledby="hero-title" className="container-site pt-4 sm:pt-5">
            <div className="on-dark relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-p via-p to-d text-white">
                {photo ? (
                    <>
                        <img src={photo} alt="" width={1600} height={700} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
                        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-d/95 via-d/80 to-d/40" />
                    </>
                ) : (
                    <>
                        <Khatam className="absolute -right-20 -top-24 -z-10 h-[26rem] w-[26rem] text-white/[0.09]" strokeWidth={0.8} />
                        <Khatam className="absolute -bottom-16 left-[46%] -z-10 hidden h-48 w-48 text-a/20 lg:block" strokeWidth={1.2} />
                    </>
                )}
                <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-14">
                    <div className="lg:col-span-7">
                        {c.kicker && <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-a">{c.kicker}</p>}
                        <h1 id="hero-title" className="display text-balance text-white">
                            {s.title}
                        </h1>
                        {s.subtitle && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">{s.subtitle}</p>}
                        <div className="mt-7 flex flex-wrap items-center gap-3">
                            {c.primary_label && c.primary_url && (
                                <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn bg-a px-6 text-d hover:brightness-105">
                                    {c.primary_label}
                                    {isExternal(c.primary_url) && <Icon name="external" size={16} />}
                                </SmartLink>
                            )}
                            {c.secondary_label && c.secondary_url && (
                                <SmartLink href={c.secondary_url} className="btn-ghost-light px-6">
                                    {c.secondary_label}
                                </SmartLink>
                            )}
                        </div>
                    </div>

                    {cover && (
                        <article className="story relative grid grid-cols-[6.5rem_1fr] items-center gap-4 rounded-2xl bg-w p-3 text-d shadow-xl sm:grid-cols-[8rem_1fr] lg:col-span-5 lg:ml-auto lg:max-w-sm lg:grid-cols-1 lg:p-4">
                            <Poster src={cover.image} width={cover.image_width} height={cover.image_height} priority alt="" className="rounded-xl lg:aspect-[4/3.6]" />
                            <div className="min-w-0 lg:px-1 lg:pb-1">
                                <p className="chip bg-t">{c.cover_label || 'Kabar utama'}</p>
                                <h2 className="story-title mt-2 line-clamp-3 text-base font-bold leading-snug text-d sm:text-lg">
                                    <Link href={cover.url} className="after:absolute after:inset-0">
                                        {cover.title}
                                    </Link>
                                </h2>
                                <p className="mt-1.5 text-xs text-m">
                                    <time dateTime={cover.published_at ?? undefined}>{formatDate(cover.published_at)}</time>
                                </p>
                            </div>
                        </article>
                    )}
                </div>
            </div>
        </section>
    );
}

interface Stat { value: string; label: string; source_label: string | null; source_url: string | null }

/** Facts as small tinted cards. Every figure carries a link to where it comes from. */
export function Stats({ s }: { s: HomeSectionData<{ items: Stat[] }> }) {
    const tints = ['tint-1', 'tint-2', 'tint-3', 'tint-4'];
    return (
        <section aria-label="Fakta madrasah" className="container-site pt-4 sm:pt-5">
            <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {s.data.items.map((it, i) => (
                    <div key={it.label} className={`flex flex-col rounded-2xl p-4 sm:p-5 ${tints[i % 4]}`}>
                        <dt className="text-sm font-medium leading-snug text-m">{it.label}</dt>
                        <dd className="order-first text-3xl font-extrabold leading-none tracking-tight text-p sm:text-4xl">{it.value}</dd>
                        {it.source_url && (
                            <dd className="mt-auto pt-1">
                                <SmartLink href={it.source_url} newTab={isExternal(it.source_url)} className="inline-flex min-h-10 items-center text-xs font-semibold text-m underline decoration-m/40 underline-offset-4 hover:text-p">
                                    {it.source_label || 'Sumber'}
                                </SmartLink>
                            </dd>
                        )}
                    </div>
                ))}
            </dl>
        </section>
    );
}
