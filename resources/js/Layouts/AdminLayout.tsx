import Icon, { type IconName } from '@/Components/Icon';
import { useSite } from '@/lib/site';
import type { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface NavItem {
    label: string;
    icon: IconName;
    /** Named route, matched with `match` for the active state. */
    route?: string;
    match?: string;
    /** Plain URL for links outside the panel; opens in a new tab. */
    href?: string;
    permission?: string;
}

/**
 * Sidebar groups, following the SMAN 1 Mojokerto panel. Content modules join a "Kelola Konten"
 * group as their admin pages are built, so the menu never links to a page that does not exist.
 */
const MENU: { group: string; items: NavItem[] }[] = [
    { group: 'Menu Utama', items: [{ label: 'Dashboard', route: 'admin.dashboard', match: 'admin.dashboard', icon: 'grid' }] },
    {
        group: 'Sistem',
        items: [
            { label: 'Pengaturan Madrasah', route: 'admin.settings.index', match: 'admin.settings.*', icon: 'sliders', permission: 'settings.manage' },
            { label: 'Akun & Kata Sandi', route: 'profile.edit', match: 'profile.*', icon: 'key' },
            { label: 'Lihat Website', href: '/', icon: 'external' },
        ],
    },
];

const initials = (name: string) =>
    name.trim().split(/\s+/).filter((w) => /^[a-z]/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A';

function Brand({ small = false }: { small?: boolean }) {
    const { site, text } = useSite();
    const logo = typeof site.logo === 'string' ? site.logo : '';
    const size = small ? 34 : 42;
    return (
        <Link href={route('admin.dashboard')} className="inline-flex min-w-0 items-center gap-3 text-white">
            {logo && <img src={logo} alt="" width={size} height={size} className="shrink-0 rounded-full bg-white object-contain p-0.5" style={{ width: size, height: size }} />}
            <span className="min-w-0">
                <strong className={`block truncate font-bold leading-tight ${small ? 'text-sm' : 'text-base'}`}>{text('site_name')}</strong>
                <small className={`block text-white/65 ${small ? 'text-xs' : 'text-[0.8125rem]'}`}>Panel Admin</small>
            </span>
        </Link>
    );
}

interface Props {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    /** The dashboard greets with its own banner instead of a page title. */
    hideTitle?: boolean;
    children: ReactNode;
}

export default function AdminLayout({ title, subtitle, actions, hideTitle = false, children }: Props) {
    const { auth, flash } = usePage<PageProps>().props;
    const [open, setOpen] = useState(false);
    const opener = useRef<HTMLButtonElement>(null);
    const perms = auth.user?.permissions ?? [];
    const role = auth.user?.roles?.[0];

    // Drawer on small screens: Escape closes, the page behind does not scroll, focus returns to the menu button.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
            opener.current?.focus();
        };
    }, [open]);

    const logout = (
        <Link href={route('logout')} method="post" as="button" aria-label="Keluar" title="Keluar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white">
            <Icon name="logout" size={18} />
        </Link>
    );

    return (
        <div className="flex min-h-dvh overflow-x-clip bg-g font-sans text-d lg:bg-[linear-gradient(to_right,var(--d)_272px,var(--g)_272px)]">
            <Head title={`${title} · Admin`} />

            <div aria-hidden="true" onClick={() => setOpen(false)}
                className={`fixed inset-0 z-40 bg-d/60 transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />

            <aside id="admin-sidebar" aria-label="Menu admin"
                className={`on-dark fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(280px,calc(100vw-48px))] flex-col bg-d text-white transition-transform duration-300 lg:sticky lg:top-0 lg:w-[272px] lg:shrink-0 lg:translate-x-0 ${
                    open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
                }`}>
                <div className="flex min-h-[88px] items-center justify-between gap-3 border-b border-white/10 px-5">
                    <Brand />
                    <button type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 lg:hidden">
                        <Icon name="close" size={18} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-4 pb-4 pt-2.5">
                    {MENU.map(({ group, items }) => {
                        const visible = items.filter((n) => !n.permission || perms.includes(n.permission));
                        if (!visible.length) return null;
                        return (
                            <div key={group}>
                                <p className="px-2.5 pb-2 pt-[18px] text-xs font-bold uppercase tracking-[0.08em] text-white/60">{group}</p>
                                <ul className="flex flex-col gap-[3px]">
                                    {visible.map((n) => {
                                        const active = !!n.match && route().current(n.match);
                                        const cls = `flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-2 text-[0.9375rem] font-medium transition-colors ${
                                            active ? 'bg-p text-white shadow-[inset_3px_0_0_var(--a)]' : 'text-white/85 hover:bg-white/[0.07] hover:text-white'
                                        }`;
                                        return (
                                            <li key={n.label}>
                                                {n.href ? (
                                                    <a href={n.href} target="_blank" rel="noopener noreferrer" className={cls}>
                                                        <Icon name={n.icon} size={20} />
                                                        {n.label}
                                                        <span className="sr-only">(tab baru)</span>
                                                    </a>
                                                ) : (
                                                    <Link href={route(n.route!)} aria-current={active ? 'page' : undefined} className={cls}>
                                                        <Icon name={n.icon} size={20} />
                                                        {n.label}
                                                    </Link>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3 border-t border-white/10 px-5 pb-5 pt-4">
                    <span aria-hidden="true" className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-a text-[0.9375rem] font-extrabold text-d">
                        {initials(auth.user?.name ?? 'Admin')}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.9375rem] font-semibold">{auth.user?.name}</span>
                        <span className="block text-[0.8125rem] capitalize text-white/65">{role ?? 'Pengelola'}</span>
                    </span>
                    {logout}
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="on-dark sticky top-0 z-30 flex min-h-[62px] items-center justify-between gap-3 bg-d px-3.5 text-white shadow-md lg:hidden">
                    <div className="flex min-w-0 items-center gap-3">
                        <button ref={opener} type="button" onClick={() => setOpen(true)} aria-label="Buka menu" aria-controls="admin-sidebar" aria-expanded={open}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                            <Icon name="menu" />
                        </button>
                        <Brand small />
                    </div>
                    {logout}
                </header>

                <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-10 pt-5 sm:px-6 sm:pb-12 sm:pt-7 lg:px-9 lg:pt-8">
                    {flash.success && (
                        <p role="status" className="mb-5 flex items-center gap-2.5 rounded-xl border border-p/30 bg-p/10 px-4 py-3 font-medium text-d">
                            <Icon name="check" size={18} className="text-p" />
                            {flash.success}
                        </p>
                    )}
                    {flash.error && (
                        <p role="alert" className="mb-5 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800">
                            <Icon name="alert" size={18} />
                            {flash.error}
                        </p>
                    )}
                    {!hideTitle && (
                        <div className="mb-6 flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between lg:mb-8">
                            <div>
                                <h1 className="font-sans text-[clamp(1.375rem,1.15rem+1vw,1.75rem)] font-extrabold leading-tight">{title}</h1>
                                {subtitle && <p className="mt-1.5 text-[0.9375rem] text-m">{subtitle}</p>}
                            </div>
                            {actions && <div className="flex shrink-0 flex-wrap gap-2.5">{actions}</div>}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
