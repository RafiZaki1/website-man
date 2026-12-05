import BottomNav from '@/Components/Site/BottomNav';
import Footer from '@/Components/Site/Footer';
import Header from '@/Components/Site/Header';
import Topbar from '@/Components/Site/Topbar';
import { absolute, describe } from '@/lib/seo';
import { useSite } from '@/lib/site';
import type { PageProps } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title?: string;
    /** Plain text or HTML; trimmed to 160 characters for the meta description. */
    description?: string | null;
    /** Link-preview image; defaults to the site's 1200×630 card. */
    image?: string | null;
    type?: 'website' | 'article';
    /** ISO date, for articles. */
    published?: string | null;
    /** schema.org objects for this page. */
    jsonLd?: Record<string, unknown>[];
    children: ReactNode;
}

const DEFAULT_IMAGE = '/og-default.jpg';

/** JSON inside <script> must not be able to close the tag. */
const ldJson = (data: Record<string, unknown>) => JSON.stringify(data).replace(/</g, '\\u003c');

export default function PublicLayout({ title, description, image, type = 'website', published, jsonLd = [], children }: Props) {
    const { site, text } = useSite();
    const { seo } = usePage<PageProps>().props;
    const name = text('site_name');
    const suffix = text('meta_title_suffix') || name;
    const fullTitle = title ? `${title} | ${suffix}` : text('site_full_name') || name;
    const desc = describe(description || text('meta_description'));
    const canonical = seo?.path ? `${seo.url}${seo.path === '/' ? '' : seo.path}` || seo.url : null;
    const ogImage = absolute(seo?.url ?? '', image || (site.og_image as string | null) || DEFAULT_IMAGE);

    return (
        <>
            <Head>
                <title>{fullTitle}</title>
                <meta name="description" content={desc} head-key="description" />
                {!seo?.indexable && <meta name="robots" content="noindex, nofollow" head-key="robots" />}
                {canonical && <link rel="canonical" href={canonical} head-key="canonical" />}
                <meta property="og:type" content={type} head-key="og:type" />
                <meta property="og:site_name" content={text('site_full_name') || name} head-key="og:site_name" />
                <meta property="og:locale" content="id_ID" head-key="og:locale" />
                <meta property="og:title" content={title ?? fullTitle} head-key="og:title" />
                <meta property="og:description" content={desc} head-key="og:description" />
                {canonical && <meta property="og:url" content={canonical} head-key="og:url" />}
                {ogImage && <meta property="og:image" content={ogImage} head-key="og:image" />}
                {ogImage && !image && <meta property="og:image:width" content="1200" head-key="og:image:width" />}
                {ogImage && !image && <meta property="og:image:height" content="630" head-key="og:image:height" />}
                {type === 'article' && published && <meta property="article:published_time" content={published} head-key="article:published_time" />}
                <meta name="twitter:card" content="summary_large_image" head-key="twitter:card" />
                <meta name="twitter:title" content={title ?? fullTitle} head-key="twitter:title" />
                <meta name="twitter:description" content={desc} head-key="twitter:description" />
                {ogImage && <meta name="twitter:image" content={ogImage} head-key="twitter:image" />}
                {jsonLd.map((d, i) => (
                    <script key={i} type="application/ld+json" head-key={`ld-${i}`} dangerouslySetInnerHTML={{ __html: ldJson(d) }} />
                ))}
            </Head>
            <a
                href="#konten"
                className="sr-only z-50 rounded-md bg-a px-4 py-2 font-semibold text-d focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
                {text('skip_link_label')}
            </a>
            <Topbar />
            <Header />
            <main id="konten" tabIndex={-1} className="min-h-[50vh] focus:outline-none">
                {children}
            </main>
            {/* Room for the fixed bottom navigation on phones and tablets. */}
            <div className="bg-d pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
                <Footer />
            </div>
            <BottomNav />
        </>
    );
}
