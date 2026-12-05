import Khatam from '@/Components/Site/Khatam';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title: string;
    summary?: string | null;
    kicker?: string | null;
    crumbs?: { label: string; href?: string }[];
    children?: ReactNode;
}

/** Inner-page masthead on a pale green band: breadcrumb, kicker, title and a short standfirst. */
export default function PageHeader({ title, summary, kicker, crumbs = [], children }: Props) {
    return (
        <header className="relative isolate overflow-hidden border-b border-ln bg-g">
            <Khatam className="absolute -right-16 -top-20 -z-10 hidden h-80 w-80 text-p/[0.07] md:block" strokeWidth={0.8} />
            <div className="container-site py-8 sm:py-12">
                <nav aria-label="Breadcrumb">
                    <ol className="flex flex-wrap items-center gap-2 text-sm text-m">
                        <li><Link href="/" className="hover:text-p hover:underline">Beranda</Link></li>
                        {crumbs.map((c) => (
                            <li key={c.label} className="flex items-center gap-2">
                                <span aria-hidden="true">/</span>
                                {c.href ? <Link href={c.href} className="hover:text-p hover:underline">{c.label}</Link> : <span aria-current="page" className="text-d">{c.label}</span>}
                            </li>
                        ))}
                    </ol>
                </nav>
                {kicker && <p className="kicker mt-7">{kicker}</p>}
                <h1 className={`${kicker ? 'mt-3' : 'mt-7'} max-w-4xl text-balance text-[2rem] font-extrabold leading-[1.1] tracking-[-0.015em] text-d sm:text-5xl`}>{title}</h1>
                {summary && <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-m sm:text-lg">{summary}</p>}
                {children}
            </div>
        </header>
    );
}
