import Icon, { type IconName } from '@/Components/Icon';
import { useSite } from '@/lib/site';
import type { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

interface NavItem {
    label: string;
    route: string;
    match: string;
    icon: IconName;
    permission?: string;
}

const NAV: NavItem[] = [
    { label: 'Dashboard', route: 'admin.dashboard', match: 'admin.dashboard', icon: 'grid' },
    { label: 'Pengaturan', route: 'admin.settings.index', match: 'admin.settings.*', icon: 'settings', permission: 'settings.manage' },
    { label: 'Profil saya', route: 'profile.edit', match: 'profile.*', icon: 'user' },
];

export default function AdminLayout({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
    const { auth, flash } = usePage<PageProps>().props;
    const { text } = useSite();
    const [open, setOpen] = useState(false);
    const perms = auth.user?.permissions ?? [];
    const items = NAV.filter((n) => !n.permission || perms.includes(n.permission));

    const nav = (
        <nav aria-label="Admin" className="flex flex-col gap-1 p-3">
            {items.map((n) => {
                const active = route().current(n.match);
                return (
                    <Link
                        key={n.route}
                        href={route(n.route)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium ${
                            active ? 'bg-p text-white' : 'text-d hover:bg-t'
                        }`}
                    >
                        <Icon name={n.icon} size={18} />
                        {n.label}
                    </Link>
                );
            })}
            <hr className="my-2 border-ln" />
            <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-d hover:bg-t">
                <Icon name="globe" size={18} />
                Lihat situs
            </a>
            <Link href={route('logout')} method="post" as="button" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-left text-sm text-d hover:bg-t">
                <Icon name="logout" size={18} />
                Keluar
            </Link>
        </nav>
    );

    return (
        <div className="min-h-screen bg-g lg:grid lg:grid-cols-[16rem_1fr]">
            <Head title={`${title} · Admin`} />
            <aside className="hidden border-r border-ln bg-white lg:block">
                <div className="border-b border-ln px-5 py-4">
                    <p className="font-serif text-lg font-semibold text-d">{text('site_name')}</p>
                    <p className="text-xs text-m">Panel admin · {auth.user?.name}</p>
                </div>
                {nav}
            </aside>

            <div className="min-w-0">
                <header className="flex items-center justify-between gap-3 border-b border-ln bg-white px-4 py-3 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button type="button" className="btn-outline px-3 lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((v) => !v)}>
                            <Icon name={open ? 'close' : 'menu'} />
                            <span className="sr-only">Menu admin</span>
                        </button>
                        <h1 className="text-xl font-semibold sm:text-2xl">{title}</h1>
                    </div>
                    <div className="flex items-center gap-2">{actions}</div>
                </header>
                {open && (
                    <div id="admin-nav" className="border-b border-ln bg-white lg:hidden">
                        {nav}
                    </div>
                )}

                <main className="space-y-4 p-4 lg:p-8">
                    {flash.success && (
                        <p role="status" className="rounded-md border border-tl bg-t px-4 py-3 text-sm font-medium text-d">
                            {flash.success}
                        </p>
                    )}
                    {flash.error && (
                        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                            {flash.error}
                        </p>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
