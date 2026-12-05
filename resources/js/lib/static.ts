/**
 * The public site can be exported as plain HTML files (php artisan site:export) and served
 * without PHP or a database, e.g. on Vercel. Those files are built with `vite build --mode static`.
 */
export const IS_STATIC = import.meta.env.MODE === 'static';

/** Makes a root-relative URL absolute on whichever host is serving the page (for share links). */
export function absoluteUrl(url: string): string {
    if (/^https?:\/\//.test(url) || typeof window === 'undefined') return url;
    return new URL(url, window.location.origin).href;
}
