import Icon, { type IconName } from '@/Components/Icon';
import { Link, router } from '@inertiajs/react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

/** Shared building blocks for the admin screens, after the SMAN 1 Mojokerto panel. */

export const CARD = 'rounded-2xl border border-ln bg-w shadow-[0_1px_2px_rgba(6,47,38,.04),0_4px_16px_rgba(6,47,38,.05)]';
export const INPUT =
    'block min-h-[46px] w-full rounded-[10px] border border-ln bg-white px-3.5 py-2.5 text-[0.9375rem] text-d placeholder:text-m/80 focus:border-p focus:outline-none focus:ring-[3px] focus:ring-p/15 disabled:bg-t';
export const LABEL = 'mb-[7px] block text-sm font-semibold text-d';
export const BTN = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border px-[18px] text-[0.9375rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';
export const BTN_PRIMARY = `${BTN} border-transparent bg-p text-white hover:bg-d`;
export const BTN_GHOST = `${BTN} border-ln bg-white text-d hover:bg-t`;
export const BTN_DANGER = `${BTN} border-transparent bg-red-700 text-white hover:bg-red-800`;

type Tone = 'green' | 'gold' | 'red' | 'gray' | 'blue';
const BADGE: Record<Tone, string> = {
    green: 'bg-emerald-50 text-emerald-800',
    gold: 'bg-a/25 text-[#5a4200]',
    red: 'bg-red-50 text-red-800',
    gray: 'bg-t text-m',
    blue: 'bg-p/10 text-p',
};

export function Badge({ tone = 'gray', children }: { tone?: Tone; children: ReactNode }) {
    return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${BADGE[tone]}`}>{children}</span>;
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <section className={`${CARD} ${className}`}>{children}</section>;
}

/** Search box that submits as a query string, keeping other filters. */
export function SearchBox({ value, placeholder, extra = {} }: { value: string; placeholder: string; extra?: Record<string, string> }) {
    const [q, setQ] = useState(value);
    useEffect(() => setQ(value), [value]);
    const submit = (e: FormEvent) => {
        e.preventDefault();
        const params = Object.fromEntries(Object.entries({ ...extra, q }).filter(([, v]) => v));
        router.get(window.location.pathname, params, { preserveState: true, replace: true });
    };
    return (
        <form onSubmit={submit} role="search" className="relative min-w-[180px] max-w-[340px] flex-1">
            <Icon name="search" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-m" />
            <label className="sr-only" htmlFor="admin-q">{placeholder}</label>
            <input id="admin-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className={`${INPUT} min-h-[42px] pl-10`} />
        </form>
    );
}

export function Pager({ links, from, to, total }: { links: { url: string | null; label: string; active: boolean }[]; from?: number | null; to?: number | null; total: number }) {
    if (links.length <= 3) {
        return <p className="text-sm text-m">{total ? `Menampilkan ${from}-${to} dari ${total}` : ''}</p>;
    }
    const label = (l: string) => l.replace('&laquo; Previous', 'Sebelumnya').replace('Next &raquo;', 'Berikutnya').replace(/&laquo;|&raquo;/g, '');
    return (
        <nav aria-label="Halaman" className="flex flex-wrap items-center justify-between gap-2.5 text-sm text-m">
            <span>Menampilkan {from}-{to} dari {total}</span>
            <ul className="flex flex-wrap gap-1">
                {links.map((l, i) => (
                    <li key={i}>
                        {l.url && !l.active ? (
                            <Link href={l.url} preserveScroll className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-ln bg-white px-2.5 font-semibold text-d hover:border-p hover:text-p">
                                {label(l.label)}
                            </Link>
                        ) : (
                            <span aria-current={l.active ? 'page' : undefined}
                                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 font-semibold ${l.active ? 'border-p bg-p text-white' : 'border-ln bg-white text-d opacity-45'}`}>
                                {label(l.label)}
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export function IconButton({ icon, label, href, onClick, danger = false, external = false }: { icon: IconName; label: string; href?: string; onClick?: () => void; danger?: boolean; external?: boolean }) {
    const cls = `inline-flex h-9 w-9 items-center justify-center rounded-lg text-m transition-colors ${danger ? 'hover:bg-red-50 hover:text-red-700' : 'hover:bg-p/10 hover:text-p'}`;
    if (href && external) {
        return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={cls}><Icon name={icon} size={18} /></a>;
    }
    if (href) {
        return <Link href={href} aria-label={label} title={label} className={cls}><Icon name={icon} size={18} /></Link>;
    }
    return <button type="button" onClick={onClick} aria-label={label} title={label} className={cls}><Icon name={icon} size={18} /></button>;
}

/** Asks before deleting; the request is a real DELETE, so it works with the browser back button afterwards. */
export function deleteWithConfirm(url: string, what: string) {
    if (window.confirm(`Hapus ${what}? Tindakan ini tidak bisa dibatalkan.`)) {
        router.delete(url, { preserveScroll: true });
    }
}

export function Toggle({ id, checked, onChange, on = 'Ya', off = 'Tidak' }: { id: string; checked: boolean; onChange: (v: boolean) => void; on?: string; off?: string }) {
    return (
        <button id={id} type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
            className="flex min-h-[46px] w-full items-center gap-3 rounded-[10px] border border-ln bg-white px-3.5 text-left text-[0.9375rem] font-medium text-d">
            <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-p' : 'bg-ln'}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${checked ? 'left-[22px]' : 'left-0.5'}`} />
            </span>
            {checked ? on : off}
        </button>
    );
}

/** Image or file picker with a preview of what is stored now and an option to clear it. */
export function UploadInput({ id, kind, current, accept, file, onFile, remove, onRemove }: {
    id: string;
    kind: 'image' | 'file';
    current: string | null;
    accept?: string | null;
    file: File | null;
    onFile: (f: File | null) => void;
    remove: boolean;
    onRemove: (v: boolean) => void;
}) {
    const [preview, setPreview] = useState<string | null>(null);
    useEffect(() => {
        if (!file || kind !== 'image') return setPreview(null);
        const u = URL.createObjectURL(file);
        setPreview(u);
        return () => URL.revokeObjectURL(u);
    }, [file, kind]);
    const shown = preview ?? (remove ? null : current);

    return (
        <div className="flex flex-wrap items-start gap-4">
            {kind === 'image' && (
                <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-ln bg-t">
                    {shown ? <img src={shown} alt="" className="h-full w-full object-cover" /> : <span className="text-xs text-m">Belum ada</span>}
                </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
                {/* The native picker's text follows the browser language and truncates, so it is hidden behind our own button. */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <input id={id} type="file" accept={accept ?? undefined} className="peer sr-only"
                        onChange={(e) => { onFile(e.target.files?.[0] ?? null); e.target.value = ''; }} />
                    <label htmlFor={id}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-ln bg-white px-3.5 text-sm font-semibold text-d hover:border-p hover:text-p peer-focus-visible:ring-[3px] peer-focus-visible:ring-p/30">
                        <Icon name={kind === 'image' ? 'image' : 'file'} size={17} />
                        {file ? 'Ganti pilihan' : current && !remove ? `Ganti ${kind === 'image' ? 'gambar' : 'berkas'}` : `Pilih ${kind === 'image' ? 'gambar' : 'berkas'}`}
                    </label>
                    {file && (
                        <span className="flex min-w-0 items-center gap-1.5 text-sm text-m">
                            <span className="truncate [max-width:16rem]">{file.name}</span>
                            <button type="button" onClick={() => onFile(null)} className="shrink-0 font-semibold text-red-700 underline underline-offset-4">batal</button>
                        </span>
                    )}
                </div>
                {kind === 'file' && current && !remove && (
                    <a href={current} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-p underline underline-offset-4">
                        <Icon name="file" size={16} />Berkas saat ini
                    </a>
                )}
                {current && !file && (
                    <label className="flex items-center gap-2 text-sm text-m">
                        <input type="checkbox" checked={remove} onChange={(e) => onRemove(e.target.checked)} className="rounded border-ln text-p focus:ring-p" />
                        Hapus {kind === 'image' ? 'gambar' : 'berkas'} saat ini
                    </label>
                )}
                <p className="text-[0.8125rem] text-m">{kind === 'image' ? 'JPG, PNG atau WebP, maksimal 5 MB. Otomatis diperkecil dan diubah ke WebP.' : 'Maksimal 20 MB.'}</p>
            </div>
        </div>
    );
}

export const fmtDate = (iso: string | null, withTime = false) =>
    iso
        ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}), timeZone: 'Asia/Jakarta' }).format(new Date(iso))
        : '-';
