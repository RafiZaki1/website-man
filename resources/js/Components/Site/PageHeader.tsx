import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface Props {
    title: string;
    summary?: string | null;
    kicker?: string | null;
    crumbs?: { label: string; href?: string }[];
    children?: ReactNode;
}

/** Inner-page masthead: breadcrumb, kicker, serif title and a short standfirst. */
export default function PageHeader({ title, summary, kicker, crumbs = [], children }: Props) {
    return (
        <header className="border-b border-ln">
            <div className="container-site py-10 sm:py-14">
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
                {kicker && <p className="kicker mt-8">{kicker}</p>}
                <h1 className={`${kicker ? 'mt-3' : 'mt-8'} max-w-4xl text-balance font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.015em] sm:text-6xl`}>{title}</h1>
                {summary && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-m">{summary}</p>}
                {children}
            </div>
        </header>
    );
}
