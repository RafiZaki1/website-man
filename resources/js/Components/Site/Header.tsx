import Icon from '@/Components/Icon';
import { DesktopNav, MobileNav } from '@/Components/Site/MainNav';
import SearchForm from '@/Components/Site/SearchForm';
import SiteLogo from '@/Components/Site/SiteLogo';
import SmartLink from '@/Components/Site/SmartLink';
import { useMenu, useSite } from '@/lib/site';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Header() {
    const { text } = useSite();
    const items = useMenu('header');
    const [drawer, setDrawer] = useState(false);
    const ctaLabel = text('header_cta_label');
    const ctaUrl = text('header_cta_url');

    useEffect(() => router.on('navigate', () => setDrawer(false)), []);
    useEffect(() => {
        if (!drawer) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [drawer]);

    return (
        <header className="sticky top-0 z-40 border-b border-ln bg-w/95 shadow-[0_1px_12px_rgba(6,47,38,0.06)] backdrop-blur lg:static lg:shadow-none">
            <div className="container-site flex min-h-16 items-center justify-between gap-6 py-2.5 lg:min-h-20 lg:py-4">
                <SiteLogo />
                <SearchForm className="ml-auto hidden w-full max-w-xs lg:flex" />
                <div className="flex shrink-0 items-center gap-2">
                    {ctaLabel && ctaUrl && (
                        <SmartLink href={ctaUrl} newTab={/^https?:/i.test(ctaUrl)} className="btn-primary hidden sm:inline-flex">
                            {ctaLabel}
                        </SmartLink>
                    )}
                    <button
                        type="button"
                        className="btn-outline px-3 lg:hidden"
                        aria-expanded={drawer}
                        aria-controls="mobile-drawer"
                        onClick={() => setDrawer((v) => !v)}
                    >
                        <Icon name={drawer ? 'close' : 'menu'} />
                        <span>{drawer ? text('menu_close_label') : text('menu_toggle_label')}</span>
                    </button>
                </div>
            </div>

            <DesktopNav items={items} label={text('nav_label')} />

            {drawer && (
                <div id="mobile-drawer" className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ln bg-w lg:hidden">
                    <div className="container-site space-y-3 py-4">
                        <SearchForm />
                        {ctaLabel && ctaUrl && (
                            <SmartLink href={ctaUrl} newTab={/^https?:/i.test(ctaUrl)} className="btn-primary w-full sm:hidden">
                                {ctaLabel}
                            </SmartLink>
                        )}
                    </div>
                    <div className="border-t border-ln pb-4">
                        <MobileNav items={items} label={text('nav_label')} onNavigate={() => setDrawer(false)} />
                    </div>
                </div>
            )}
        </header>
    );
}
