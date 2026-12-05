import { useSite } from '@/lib/site';
import { Link } from '@inertiajs/react';
import { PropsWithChildren, ReactNode } from 'react';

/** Sign-in and password pages: one card on the deep green, as on the SMAN 1 Mojokerto panel. */
export default function Guest({ title, intro, children }: PropsWithChildren<{ title?: string; intro?: ReactNode }>) {
    const { site, text } = useSite();
    const logo = typeof site.logo === 'string' ? site.logo : '';
    return (
        <div className="grid min-h-dvh place-items-center bg-d bg-[radial-gradient(1200px_500px_at_10%_-10%,color-mix(in_srgb,var(--p)_85%,white)_0,transparent_60%),linear-gradient(160deg,var(--d)_0%,color-mix(in_srgb,var(--p)_70%,var(--d))_55%,var(--p)_100%)] px-4 py-6 font-sans">
            <main className="w-full max-w-[420px] overflow-hidden rounded-[20px] bg-w px-7 pb-8 shadow-[0_24px_60px_rgba(2,20,16,.4)]">
                <div aria-hidden="true" className="-mx-7 mb-7 h-1 bg-[linear-gradient(90deg,var(--p)_0_65%,var(--a)_65%_100%)]" />
                <Link href="/" className="mb-6 flex items-center gap-3">
                    {logo && <img src={logo} alt="" width={52} height={52} className="h-[52px] w-[52px] object-contain" />}
                    <span>
                        <strong className="block text-[1.0625rem] font-bold text-d">{text('site_full_name') || text('site_name')}</strong>
                        <small className="text-[0.8125rem] text-m">Panel Admin Website</small>
                    </span>
                </Link>
                {title && <h1 className="mb-1.5 font-sans text-[1.375rem] font-extrabold text-d">{title}</h1>}
                {intro && <p className="mb-[22px] text-[0.8125rem] text-m">{intro}</p>}
                {children}
            </main>
        </div>
    );
}
