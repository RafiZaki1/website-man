import Icon, { type IconName } from '@/Components/Icon';
import SmartLink from '@/Components/Site/SmartLink';
import { isExternal, useSite } from '@/lib/site';
import { usePage } from '@inertiajs/react';

interface Item { href: string; label: string; icon: IconName; match: (path: string) => boolean }

const ITEMS: Item[] = [
    { href: '/', label: 'Beranda', icon: 'home', match: (p) => p === '/' },
    { href: '/profil', label: 'Profil', icon: 'school', match: (p) => p === '/profil' || p === '/guru' || p === '/alumni' },
    { href: '/berita', label: 'Berita', icon: 'news', match: (p) => p.startsWith('/berita') },
    { href: '/galeri', label: 'Galeri', icon: 'image', match: (p) => p === '/galeri' || p === '/majalah' },
];

/**
 * App-style navigation bar fixed to the bottom of phone and tablet screens.
 * The raised button in the middle is the registration (PPDB) link from the header setting.
 */
export default function BottomNav() {
    const { text } = useSite();
    const path = usePage().url.split(/[?#]/)[0];
    const ctaUrl = text('header_cta_url');

    const link = (it: Item) => {
        const on = it.match(path);
        return (
            <SmartLink key={it.href} href={it.href} aria-current={on ? 'page' : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-end gap-0.5 rounded-xl pb-1 text-[0.6875rem] font-semibold transition-colors ${on ? 'text-p' : 'text-m hover:text-p'}`}>
                <Icon name={it.icon} size={22} strokeWidth={on ? 2.2 : 1.8} />
                <span>{it.label}</span>
                <span aria-hidden="true" className={`h-1 w-1 rounded-full ${on ? 'bg-p' : 'bg-transparent'}`} />
            </SmartLink>
        );
    };

    return (
        <nav aria-label="Navigasi cepat" className="fixed inset-x-0 bottom-0 z-40 border-t border-ln bg-w/95 px-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_24px_rgba(6,47,38,0.08)] backdrop-blur lg:hidden">
            <div className="mx-auto grid max-w-lg grid-cols-5 items-end">
                {link(ITEMS[0])}
                {link(ITEMS[1])}
                {ctaUrl ? (
                    <SmartLink href={ctaUrl} newTab={isExternal(ctaUrl)} className="group flex flex-col items-center gap-0.5 pb-1 text-[0.6875rem] font-extrabold text-d">
                        <span className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-p text-white shadow-[0_0_0_5px_var(--w),0_8px_18px_rgba(6,47,38,0.3)] transition-transform group-active:scale-95">
                            <Icon name="cap" size={26} strokeWidth={2} />
                        </span>
                        <span>Daftar</span>
                        {isExternal(ctaUrl) && <span className="sr-only">(membuka situs pendaftaran)</span>}
                    </SmartLink>
                ) : <span />}
                {link(ITEMS[2])}
                {link(ITEMS[3])}
            </div>
        </nav>
    );
}
