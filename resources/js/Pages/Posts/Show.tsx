import Icon from '@/Components/Icon';
import Poster from '@/Components/Site/Poster';
import { StoryTile } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatDate } from '@/lib/format';
import type { PostCard } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    post: PostCard & { body: string | null; source_url: string | null; absolute_url: string; image_absolute: string | null };
    related: PostCard[];
}

export default function PostShow({ post, related }: Props) {
    const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(post.absolute_url);
            setCopied('ok');
        } catch {
            setCopied('fail');
        }
        setTimeout(() => setCopied('idle'), 2500);
    };
    const share = encodeURIComponent(`${post.title} ${post.absolute_url}`);

    return (
        <PublicLayout title={post.title} description={post.excerpt ?? undefined}>
            <Head>
                <link rel="canonical" href={post.absolute_url} head-key="canonical" />
                <meta property="og:type" content="article" head-key="og:type" />
                <meta property="og:title" content={post.title} head-key="og:title" />
                {post.excerpt && <meta property="og:description" content={post.excerpt} head-key="og:description" />}
                <meta property="og:url" content={post.absolute_url} head-key="og:url" />
                {post.image_absolute && <meta property="og:image" content={post.image_absolute} head-key="og:image" />}
                <meta name="twitter:card" content="summary_large_image" head-key="twitter:card" />
            </Head>

            <article>
                <header className="container-site pb-8 pt-8 sm:pt-12">
                    <nav aria-label="Breadcrumb">
                        <ol className="flex flex-wrap items-center gap-2 text-sm text-m">
                            <li><Link href="/" className="hover:text-p hover:underline">Beranda</Link></li>
                            <li aria-hidden="true">/</li>
                            <li><Link href="/berita" className="hover:text-p hover:underline">Berita</Link></li>
                            {post.category && (
                                <>
                                    <li aria-hidden="true">/</li>
                                    <li><Link href={`/berita?kategori=${post.category.slug}`} className="hover:text-p hover:underline">{post.category.name}</Link></li>
                                </>
                            )}
                        </ol>
                    </nav>
                    <h1 className="mt-8 max-w-4xl text-balance font-serif text-3xl font-semibold leading-[1.1] tracking-[-0.015em] sm:text-5xl">{post.title}</h1>
                    <p className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-m">
                        <time dateTime={post.published_at ?? undefined} className="font-semibold text-d">{formatDate(post.published_at)}</time>
                        <span aria-hidden="true">/</span>
                        <span>{post.reading_minutes} menit baca</span>
                        <span aria-hidden="true">/</span>
                        <span>Humas MAN 2 Mojokerto</span>
                    </p>
                </header>

                <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 border-t border-ln pt-10 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                        <div className="lg:sticky lg:top-6">
                            <Poster src={post.image} width={post.image_width} height={post.image_height} priority alt={`Poster: ${post.title}`} className="mx-auto max-w-sm rounded-sm lg:max-w-none" />
                            <div className="mt-6 flex flex-wrap gap-2">
                                <a href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
                                    <Icon name="whatsapp" size={18} /> Bagikan
                                </a>
                                <button type="button" onClick={copy} className="btn-outline">
                                    <Icon name="link" size={18} /> {copied === 'ok' ? 'Tautan disalin' : copied === 'fail' ? 'Gagal menyalin' : 'Salin tautan'}
                                </button>
                                <span className="sr-only" aria-live="polite">{copied === 'ok' ? 'Tautan disalin' : copied === 'fail' ? 'Tautan gagal disalin' : ''}</span>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-8">
                        {post.body ? (
                            <div className="prose-article" dangerouslySetInnerHTML={{ __html: post.body }} />
                        ) : (
                            <p className="text-m">[Isi berita belum tersedia]</p>
                        )}
                        {post.source_url && (
                            <p className="mt-10 max-w-[68ch] border-t border-ln pt-5 text-sm text-m">
                                Terbit pertama di{' '}
                                <a href={post.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-p underline underline-offset-4">situs lama MAN 2 Mojokerto</a>.
                            </p>
                        )}
                    </div>
                </div>
            </article>

            {related.length > 0 && (
                <section aria-labelledby="related-title" className="mt-16 border-t border-ln bg-white py-14">
                    <div className="container-site">
                        <h2 id="related-title" className="h-section">Kabar lain</h2>
                        <div className="rail mt-8 sm:grid sm:grid-cols-3 sm:gap-6">
                            {related.map((p) => <StoryTile key={p.id} post={p} />)}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
