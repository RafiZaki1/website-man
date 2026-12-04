import Icon from '@/Components/Icon';
import Poster from '@/Components/Site/Poster';
import SmartLink from '@/Components/Site/SmartLink';
import { formatDate } from '@/lib/format';
import { isExternal } from '@/lib/site';
import type { HomeSectionData, PostCard } from '@/types';
import { Link } from '@inertiajs/react';

type Cfg = Record<string, string | undefined>;

export function AnnouncementBar({ s }: { s: HomeSectionData<{ title: string; body: string | null; url: string | null; url_label: string | null }> }) {
    const a = s.data;
    return (
        <div className="bg-t">
            <div className="container-site flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
                <span className="kicker shrink-0 text-xs">Pengumuman</span>
                <p className="font-semibold text-d">{a.title}</p>
                {a.body && <p className="hidden text-m xl:block">{a.body}</p>}
                {a.url && (
                    <SmartLink href={a.url} newTab={isExternal(a.url)} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-p underline decoration-a decoration-2 underline-offset-4 hover:text-d sm:ml-auto">
                        {a.url_label || a.title}
                        <Icon name="arrowRight" size={16} />
                    </SmartLink>
                )}
            </div>
        </div>
    );
}

/** The cover: one big serif headline on the left, the featured poster as the "cover photo" on the right. */
export function Hero({ s }: { s: HomeSectionData<{ cover: PostCard | null }, Cfg> }) {
    const c = s.config;
    const cover = s.data.cover;
    return (
        <section aria-labelledby="hero-title" className="border-b border-ln">
            <div className="container-site grid gap-10 py-10 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-14">
                <div className="flex flex-col justify-center lg:col-span-7">
                    {c.kicker && <p className="kicker mb-6">{c.kicker}</p>}
                    <h1 id="hero-title" className="display text-balance">
                        {s.title}
                    </h1>
                    {s.subtitle && <p className="mt-6 max-w-xl text-lg leading-relaxed text-m sm:text-xl">{s.subtitle}</p>}
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        {c.primary_label && c.primary_url && (
                            <SmartLink href={c.primary_url} newTab={isExternal(c.primary_url)} className="btn-primary px-6 text-base">
                                {c.primary_label}
                                {isExternal(c.primary_url) && <Icon name="external" size={16} />}
                            </SmartLink>
                        )}
                        {c.secondary_label && c.secondary_url && (
                            <SmartLink href={c.secondary_url} className="link-more text-base">
                                {c.secondary_label}
                            </SmartLink>
                        )}
                    </div>
                </div>

                {cover && (
                    <article className="story relative lg:col-span-5">
                        <div className="grid grid-cols-[minmax(0,9rem)_1fr] gap-5 sm:grid-cols-[minmax(0,13rem)_1fr] lg:block">
                            <div className="relative">
                                <Poster src={cover.image} width={cover.image_width} height={cover.image_height} priority alt="" className="rounded-sm lg:mx-auto lg:max-w-[26rem]" />
                            </div>
                            <div className="lg:mx-auto lg:mt-5 lg:max-w-[26rem]">
                                <p className="kicker text-xs">{c.cover_label}</p>
                                <h2 className="story-title mt-2 font-serif text-xl font-semibold leading-snug sm:text-2xl">
                                    <Link href={cover.url} className="after:absolute after:inset-0">
                                        {cover.title}
                                    </Link>
                                </h2>
                                <p className="mt-2 text-sm text-m">
                                    {cover.category?.name} <span aria-hidden="true">/</span>{' '}
                                    <time dateTime={cover.published_at ?? undefined}>{formatDate(cover.published_at)}</time>
                                </p>
                            </div>
                        </div>
                    </article>
                )}
            </div>
        </section>
    );
}

interface Stat { value: string; label: string; source_label: string | null; source_url: string | null }

/** Facts strip. Every figure carries a link to where it comes from. */
export function Stats({ s }: { s: HomeSectionData<{ items: Stat[] }> }) {
    return (
        <section aria-label="Fakta madrasah" className="border-b border-ln bg-w">
            <dl className="container-site grid grid-cols-2 lg:grid-cols-4">
                {s.data.items.map((it, i) => (
                    <div key={it.label} className={`flex flex-col py-6 sm:py-8 ${i % 2 ? 'pl-5 sm:pl-8' : 'pr-5 sm:pr-8'} ${i % 2 ? 'border-l border-ln' : ''} ${i > 1 ? 'border-t border-ln lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-8' : ''}`}>
                        <dt className="text-sm leading-snug text-m">{it.label}</dt>
                        <dd className="order-first font-serif text-4xl font-semibold leading-none text-p sm:text-5xl">{it.value}</dd>
                        {it.source_url && (
                            <dd className="mt-2">
                                <SmartLink href={it.source_url} newTab={isExternal(it.source_url)} className="inline-flex min-h-11 items-center text-xs font-semibold text-m underline decoration-ln underline-offset-4 hover:text-p hover:decoration-a">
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
