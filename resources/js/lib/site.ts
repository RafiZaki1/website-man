import { usePage } from '@inertiajs/react';
import type { MenuItem, PageProps } from '@/types';

/** Read a text setting; returns '' when missing so callers can hide empty blocks. */
export function useSite() {
    const { site } = usePage<PageProps>().props;
    const text = (key: string): string => {
        const v = site[key];
        return typeof v === 'string' ? v.replace('{year}', String(new Date().getFullYear())) : '';
    };
    return { site, text };
}

export function useMenu(location: 'header' | 'topbar' | 'footer'): MenuItem[] {
    const { menus } = usePage<PageProps>().props;
    return Array.isArray(menus) ? [] : (menus[location] ?? []);
}

export function isExternal(href: string | null): boolean {
    return !!href && /^https?:\/\//i.test(href);
}

export function telHref(value: string): string {
    return 'tel:' + value.replace(/[^0-9+]/g, '');
}

export function waHref(value: string): string {
    return 'https://wa.me/' + value.replace(/[^0-9]/g, '');
}
