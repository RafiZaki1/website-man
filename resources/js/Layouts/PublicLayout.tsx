import BottomNav from '@/Components/Site/BottomNav';
import Footer from '@/Components/Site/Footer';
import Header from '@/Components/Site/Header';
import Topbar from '@/Components/Site/Topbar';
import { useSite } from '@/lib/site';
import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title?: string;
    description?: string;
    children: ReactNode;
}

export default function PublicLayout({ title, description, children }: Props) {
    const { text } = useSite();
    const suffix = text('meta_title_suffix');
    const fullTitle = title ? (suffix ? `${title} | ${suffix}` : title) : text('site_full_name') || text('site_name');

    return (
        <>
            <Head>
                <title>{fullTitle}</title>
                <meta name="description" content={description || text('meta_description')} head-key="description" />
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
