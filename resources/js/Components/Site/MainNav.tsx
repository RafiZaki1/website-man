import Icon from '@/Components/Icon';
import SmartLink from '@/Components/Site/SmartLink';
import type { MenuItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

/**
 * Desktop navigation bar. Dropdowns open on click/Enter (no hover, so a click never fights a hover),
 * close on Escape or outside click. Nested levels fly out to the right.
 */
export function DesktopNav({ items, label }: { items: MenuItem[]; label: string }) {
    const [open, setOpen] = useState<number[]>([]);
    const ref = useRef<HTMLElement>(null);
    const url = usePage().url;
    const path = url.split(/[?#]/)[0];
    // A link with a query (e.g. /berita?kategori=ppdb) is current only on that exact listing.
    const current = (href: string | null) => {
        if (!href || /^https?:/.test(href)) return false;
        if (href.includes('?')) return url === href;
        const base = href.split('#')[0];
        return base === '/' ? path === '/' : path === base || path.startsWith(base + '/');
    };
    const inBranch = (item: MenuItem): boolean => current(item.href) || item.children.some(inBranch);
    // A dropdown is marked only when no plain top-level link already claims the page.
    const topClaims = items.some((i) => !i.children.length && current(i.href));

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen([]);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen([]);
        };
        document.addEventListener('mousedown', onDoc);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDoc);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    const toggle = (depth: number, id: number) =>
        setOpen((prev) => (prev[depth] === id ? prev.slice(0, depth) : [...prev.slice(0, depth), id]));

    const renderItems = (list: MenuItem[], depth: number) =>
        list.map((item) => {
            const hasChildren = item.children.length > 0;
            const isOpen = open[depth] === item.id;
            const top = depth === 0;
            const base = top
                ? 'flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold transition-colors'
                : 'flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-d hover:bg-t hover:text-p';
            const pill = (on: boolean) => (on ? 'bg-t text-p' : 'text-d hover:bg-g hover:text-p');

            return (
                <li
                    key={item.id}
                    className="relative"
                >
                    {hasChildren ? (
                        <button
                            type="button"
                            className={`${base} ${top ? pill(isOpen || (!topClaims && inBranch(item))) : ''}`}
                            aria-expanded={isOpen}
                            onClick={() => toggle(depth, item.id)}
                        >
                            {item.label}
                            <Icon name={top ? 'chevronDown' : 'chevronRight'} size={16} />
                        </button>
                    ) : item.href ? (
                        <SmartLink href={item.href} newTab={item.new_tab} className={`${base} ${top ? pill(current(item.href)) : ''}`} aria-current={current(item.href) ? 'page' : undefined} onClick={() => setOpen([])}>
                            {item.label}
                            {item.new_tab && <Icon name="external" size={14} className="text-m" />}
                        </SmartLink>
                    ) : null}

                    {hasChildren && isOpen && (
                        <ul
                            className={`absolute z-40 min-w-64 rounded-xl border border-ln bg-w p-1.5 shadow-xl ${
                                top ? 'left-0 top-full mt-1' : 'left-full top-0 -mt-1.5 ml-1'
                            }`}
                        >
                            {item.href && (
                                <li>
                                    <SmartLink href={item.href} newTab={item.new_tab} className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-p hover:bg-t">
                                        {item.label}
                                    </SmartLink>
                                </li>
                            )}
                            {renderItems(item.children, depth + 1)}
                        </ul>
                    )}
                </li>
            );
        });

    return (
        <nav ref={ref} aria-label={label} className="hidden border-t border-ln bg-w lg:block">
            <div className="container-site">
                <ul className="-mx-3 flex flex-wrap gap-0.5 py-2">{renderItems(items, 0)}</ul>
            </div>
        </nav>
    );
}

/** Mobile navigation: accordion list inside the drawer. */
export function MobileNav({ items, label, onNavigate }: { items: MenuItem[]; label: string; onNavigate: () => void }) {
    const [open, setOpen] = useState<Record<number, boolean>>({});

    const render = (list: MenuItem[], depth: number) => (
        <ul className={depth ? 'border-l border-ln ml-4' : ''}>
            {list.map((item) => {
                const hasChildren = item.children.length > 0;
                const isOpen = !!open[item.id];
                return (
                    <li key={item.id}>
                        {hasChildren ? (
                            <>
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpen((o) => ({ ...o, [item.id]: !o[item.id] }))}
                                    className="flex min-h-12 w-full items-center justify-between px-4 text-left font-semibold text-d"
                                >
                                    {item.label}
                                    <Icon name="chevronDown" size={18} className={isOpen ? 'rotate-180' : ''} />
                                </button>
                                {isOpen && (
                                    <>
                                        {item.href && (
                                            <SmartLink href={item.href} newTab={item.new_tab} onClick={onNavigate} className="ml-4 flex min-h-11 items-center px-4 text-p">
                                                {item.label}
                                            </SmartLink>
                                        )}
                                        {render(item.children, depth + 1)}
                                    </>
                                )}
                            </>
                        ) : item.href ? (
                            <SmartLink
                                href={item.href}
                                newTab={item.new_tab}
                                onClick={onNavigate}
                                className="flex min-h-12 items-center gap-2 px-4 text-d"
                            >
                                {item.label}
                                {item.new_tab && <Icon name="external" size={14} className="text-m" />}
                            </SmartLink>
                        ) : null}
                    </li>
                );
            })}
        </ul>
    );

    return (
        <nav aria-label={label} className="divide-y divide-ln">
            {render(items, 0)}
        </nav>
    );
}
