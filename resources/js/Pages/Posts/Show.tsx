import Icon from '@/Components/Icon';
import ArticleBody, { useArticle } from '@/Components/Site/ArticleBody';
import Poster from '@/Components/Site/Poster';
import ReadingProgress from '@/Components/Site/ReadingProgress';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatDate } from '@/lib/format';
import type { PageProps, PostCard } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { absolute, breadcrumbLd, describe } from '@/lib/seo';
import { useSite } from '@/lib/site';

type Neighbour = { title: string; slug: string } | null;

interface Props {
    post: PostCard & { body: string | null; source_url: string | null };
    related: PostCard[];
    older: Neighbour;
    newer: Neighbour;
}

function ShareButtons({ url, title }: { url: string; title: string }) {
    const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied('ok');
        } catch {
            setCopied('fail');
        }
        setTimeout(() => setCopied('idle'), 2500);
    };
    const share = encodeURIComponent(`${title} ${url}`);
    return (
        <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <Icon name="whatsapp" size={18} /> Bagikan ke WhatsApp
            </a>
            <button type="button" onClick={copy} className="btn-outline">
                <Icon name={copied === 'ok' ? 'check' : 'link'} size={18} /> {copied === 'ok' ? 'Tautan disalin' : copied === 'fail' ? 'Gagal menyalin' : 'Salin tautan'}
            </button>
            <span className="sr-only" aria-live="polite">{copied === 'ok' ? 'Tautan disalin' : copied === 'fail' ? 'Tautan gagal disalin' : ''}</span>
        </div>
    );
}

/** The poster as a figure that opens the full image, since humas posters carry their own text. */
function PosterFigure({ post, className = '' }: { post: Props['post']; className?: string }) {
    if (!post.image) return null;
    return (
        <figure className={className}>
            <a href={post.image} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-2xl ring-1 ring-ln">
                <Poster src={post.image} width={post.image_width} height={post.image_height} priority alt={`Poster: ${post.title}`} className="w-full transition-transform duration-300 group-hover:scale-[1.02]" />
                <span className="sr-only"> (buka poster ukuran penuh)</span>
            </a>
            <figcaption className="mt-2 flex items-center gap-1.5 text-xs text-m">
                <Icon name="image" size={14} /> Ketuk poster untuk melihat ukuran penuh
            </figcaption>
        </figure>
    );
}

export default function PostShow({ post, related, older, newer }: Props) {
    const body = useArticle(post.body);
    const { seo } = usePage<PageProps>().props;
    const { site, text } = useSite();
    // The public address, so shared links point at the site and not at whichever host rendered the page.
    const shareUrl = `${seo.url}${post.url}`;
    const readRef = useRef<HTMLDivElement>(null);
    // A category that is literally called "Berita" would only repeat the crumb before it.
    const showCategory = post.category && post.category.name.toLowerCase() !== 'berita';

    return (
        <PublicLayout
            title={post.title}
            description={post.excerpt || post.body}
            image={post.image}
            type="article"
            published={post.published_at}
            jsonLd={[
                {
                    '@context': 'https://schema.org',
                    '@type': 'NewsArticle',
                    headline: post.title.slice(0, 110),
                    description: describe(post.excerpt || post.body),
                    datePublished: post.published_at,
                    image: post.image ? [absolute(seo.url, post.image)] : undefined,
                    mainEntityOfPage: shareUrl,
                    author: { '@type': 'Organization', name: text('contact_person') || `Humas ${text('site_name')}` },
                    publisher: { '@type': 'Organization', name: text('site_full_name') || text('site_name'), logo: { '@type': 'ImageObject', url: absolute(seo.url, site.logo as string | null) } },
                },
                breadcrumbLd(seo.url, [
                    { name: 'Beranda', path: '/' },
                    { name: 'Berita', path: '/berita' },
                    ...(showCategory ? [{ name: post.category!.name, path: `/berita?kategori=${post.category!.slug}` }] : []),
                    { name: post.title },
                ]),
            ]}
        >
            <ReadingProgress target={readRef} />

            <article>
                <header className="border-b border-ln bg-g">
                    <div className="container-site pb-8 pt-7 sm:pb-10 sm:pt-10">
                        <nav aria-label="Breadcrumb">
                            <ol className="flex flex-wrap items-center gap-2 text-sm text-m">
                                <li><Link href="/" className="hover:text-p hover:underline">Beranda</Link></li>
                                <li aria-hidden="true">/</li>
                                <li><Link href="/berita" className="hover:text-p hover:underline">Berita</Link></li>
                                {showCategory && (
                                    <>
                                        <li aria-hidden="true">/</li>
                                        <li><Link href={`/berita?kategori=${post.category!.slug}`} className="hover:text-p hover:underline">{post.category!.name}</Link></li>
                                    </>
                                )}
                            </ol>
                        </nav>
                        {showCategory && post.category && (
                            <Link href={`/berita?kategori=${post.category.slug}`} className="mt-6 inline-flex min-h-8 items-center rounded-full bg-t px-3 text-xs font-bold text-p hover:bg-tl sm:mt-8">{post.category.name}</Link>
                        )}
                        <h1 className={`${showCategory ? 'mt-4' : 'mt-6 sm:mt-8'} max-w-4xl text-balance text-[1.625rem] font-extrabold leading-[1.18] tracking-[-0.01em] text-d sm:text-[2.75rem]`}>{post.title}</h1>
                        <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-m">
                            <li className="flex items-center gap-1.5"><Icon name="calendar" size={16} className="text-p" /><time dateTime={post.published_at ?? undefined} className="font-semibold text-d">{formatDate(post.published_at)}</time></li>
                            <li className="flex items-center gap-1.5"><Icon name="book" size={16} className="text-p" />{post.reading_minutes} menit baca</li>
                            <li className="flex items-center gap-1.5"><Icon name="user" size={16} className="text-p" />Humas MAN 2 Mojokerto</li>
                        </ul>
                    </div>
                </header>

                <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_22rem]">
                    <div ref={readRef} className="min-w-0">
                        {body.html ? <ArticleBody html={body.html} /> : <p className="text-m">[Isi berita belum tersedia]</p>}
                        {/* On phones the text comes first so the reader starts reading at once; the poster follows it. */}
                        <PosterFigure post={post} className="mx-auto mt-10 max-w-xs lg:hidden" />

                        <div className="mt-10 max-w-[68ch] rounded-2xl border border-ln bg-g p-5 sm:p-6">
                            <p className="font-bold text-d">Bagikan berita ini</p>
                            <p className="mt-1 text-sm text-m">Kirim ke grup kelas atau wali murid yang perlu tahu.</p>
                            <div className="mt-4"><ShareButtons url={shareUrl} title={post.title} /></div>
                            {post.source_url && (
                                <p className="mt-5 border-t border-ln pt-4 text-sm text-m">
                                    Terbit pertama di{' '}
                                    <a href={post.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-p underline underline-offset-4">situs lama MAN 2 Mojokerto</a>.
                                </p>
                            )}
                        </div>

                        {(older || newer) && (
                            <nav aria-label="Berita sebelum dan sesudahnya" className="mt-8 grid max-w-[68ch] gap-3 sm:grid-cols-2">
                                {older ? (
                                    <Link href={`/berita/${older.slug}`} className="group flex flex-col rounded-2xl border border-ln p-4 transition-colors hover:border-p hover:bg-t">
                                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-m"><Icon name="arrowLeft" size={14} />Sebelumnya</span>
                                        <span className="mt-2 line-clamp-2 font-bold leading-snug text-d group-hover:text-p">{older.title}</span>
                                    </Link>
                                ) : <span className="hidden sm:block" />}
                                {newer && (
                                    <Link href={`/berita/${newer.slug}`} className="group flex flex-col rounded-2xl border border-ln p-4 text-right transition-colors hover:border-p hover:bg-t">
                                        <span className="flex items-center justify-end gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-m">Berikutnya<Icon name="arrowRight" size={14} /></span>
                                        <span className="mt-2 line-clamp-2 font-bold leading-snug text-d group-hover:text-p">{newer.title}</span>
                                    </Link>
                                )}
                            </nav>
                        )}
                    </div>

                    <aside aria-label="Poster dan bagikan" className="hidden lg:block">
                        <div className="sticky top-6 space-y-6">
                            <PosterFigure post={post} />
                            <ShareButtons url={shareUrl} title={post.title} />
                        </div>
                    </aside>
                </div>
            </article>

            {related.length > 0 && (
                <section aria-labelledby="related-title" className="border-t border-ln bg-g py-12 sm:py-14">
                    <div className="container-site">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <h2 id="related-title" className="text-2xl font-extrabold text-d">Baca juga</h2>
                            <Link href="/berita" className="link-more">Semua berita<Icon name="arrowRight" size={14} /></Link>
                        </div>
                        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((p) => (
                                <li key={p.id} className="story relative flex gap-4 rounded-2xl border border-ln bg-w p-3 transition-shadow hover:shadow-md">
                                    <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl bg-tl">
                                        {p.image && <img src={p.image} alt="" width={160} height={200} loading="lazy" className="h-full w-full object-cover" />}
                                    </div>
                                    <div className="min-w-0 py-1">
                                        <p className="text-xs text-m">{formatDate(p.published_at)}</p>
                                        <h3 className="story-title mt-1 line-clamp-3 text-[0.9375rem] font-bold leading-snug text-d">
                                            <Link href={`/berita/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
                                        </h3>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
