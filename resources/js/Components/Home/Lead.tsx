import Icon from '@/Components/Icon';
import SmartLink from '@/Components/Site/SmartLink';
import { isExternal, useSite } from '@/lib/site';
import type { HomeSectionData } from '@/types';
import { IS_STATIC } from '@/lib/static';

type Cfg = Record<string, string | undefined>;

export function AnnouncementBar({ s }: { s: HomeSectionData<{ title: string; body: string | null; url: string | null; url_label: string | null }> }) {
    const a = s.data;
    return (
        <div className="border-b border-tl bg-t">
            <div className="container-site flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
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

/**
 * Opening: headline, a search box as the main way in, and popular shortcuts on the left;
 * on the right a single framed photo of the main building, as tall as the text.
 */
interface HeroPhoto { src: string; alt: string; caption: string | null }

export function Hero({ s }: { s: HomeSectionData<{ photos: HeroPhoto[] }, Cfg> }) {
    const c = s.config;
    const photo = s.data.photos[0];
    const { text } = useSite();
    const popular = [
        c.primary_label && c.primary_url ? { label: c.primary_label, url: c.primary_url } : null,
        { label: 'Prestasi', url: '/berita?kategori=prestasi' },
        { label: "Ma'had Fazat", url: '/mahad' },
        { label: 'Galeri', url: '/galeri' },
    ].filter(Boolean) as { label: string; url: string }[];

    return (
        <section aria-labelledby="hero-title" className="relative overflow-hidden">
            <div className="container-site grid gap-10 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:py-14">
                <div className="lg:col-span-6">
                    {c.kicker && (
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-p">
                            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-a" />
                            {c.kicker}
                        </p>
                    )}
                    <h1 id="hero-title" className="display mt-4 text-balance">{s.title}</h1>
                    {s.subtitle && <p className="mt-4 max-w-xl text-base leading-relaxed text-m sm:text-lg">{s.subtitle}</p>}

                    <form action={IS_STATIC ? '/berita' : '/cari'} method="get" role="search" className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-ln bg-w p-1.5 shadow-[0_12px_32px_-12px_rgba(6,47,38,0.25)] focus-within:border-p">
                        <label htmlFor="hero-q" className="sr-only">{text('search_placeholder') || 'Cari'}</label>
                        <Icon name="search" size={20} className="ml-3 shrink-0 text-m" />
                        <input id="hero-q" name="q" type="search" placeholder={text('search_placeholder') || 'Cari informasi madrasah'}
                            className="min-h-11 w-full min-w-0 border-0 bg-transparent px-1 text-base text-d placeholder:text-m focus:ring-0" />
                        <button type="submit" className="btn-primary shrink-0 px-5">{text('search_label') || 'Cari'}</button>
                    </form>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-sm text-m">Sering dicari:</span>
                        {popular.map((it) => (
                            <SmartLink key={it.label} href={it.url} newTab={isExternal(it.url)}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-t px-3.5 text-sm font-semibold text-p transition-colors hover:bg-p hover:text-white">
                                {it.label}
                                {isExternal(it.url) && <Icon name="external" size={13} />}
                            </SmartLink>
                        ))}
                    </div>
                    {c.secondary_label && c.secondary_url && (
                        <SmartLink href={c.secondary_url} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-d underline decoration-a decoration-2 underline-offset-[6px] hover:text-p">
                            {c.secondary_label}
                            <Icon name="arrowRight" size={16} />
                        </SmartLink>
                    )}
                </div>

                {/* One framed photo of the school; on desktop it stretches to the height of the text beside it. */}
                {photo && (
                    <figure className="relative overflow-hidden rounded-3xl bg-t shadow-[0_24px_48px_-24px_rgba(6,47,38,0.45)] lg:col-span-6">
                        <img src={photo.src} alt={photo.alt} width={738} height={414} fetchPriority="high"
                            className="aspect-video h-full w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto" />
                        {photo.caption && (
                            <figcaption className="absolute bottom-3 left-3 rounded-full bg-w/90 px-3 py-1.5 text-xs font-semibold text-d backdrop-blur">
                                {photo.caption}
                            </figcaption>
                        )}
                    </figure>
                )}
            </div>
        </section>
    );
}

interface Stat { value: string; label: string; source_label: string | null; source_url: string | null }

/** Key figures as a strip of big numbers; every figure links to where it comes from. */
export function Stats({ s }: { s: HomeSectionData<{ items: Stat[] }> }) {
    return (
        <section aria-label="Madrasah dalam angka" className="py-8 sm:py-10">
            <div className="container-site">
                <dl className="grid grid-cols-2 gap-y-8 rounded-3xl border border-ln bg-w px-5 py-7 sm:px-8 lg:grid-cols-4 lg:divide-x lg:divide-ln lg:px-0">
                    {s.data.items.map((it) => (
                        <div key={it.label} className="flex flex-col pr-4 lg:px-8">
                            <dt className="mt-2 text-sm font-medium leading-snug text-d">{it.label}</dt>
                            <dd className="order-first text-4xl font-extrabold leading-none tracking-tight text-p sm:text-5xl">{it.value}</dd>
                            {it.source_url && (
                                <dd>
                                    <SmartLink href={it.source_url} newTab={isExternal(it.source_url)} className="inline-flex min-h-10 items-center text-xs text-m underline decoration-m/40 underline-offset-4 hover:text-p">
                                        Sumber: {it.source_label || 'tautan'}
                                    </SmartLink>
                                </dd>
                            )}
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
