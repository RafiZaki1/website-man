import Icon, { type IconName } from '@/Components/Icon';
import AdminLayout from '@/Layouts/AdminLayout';
import { dateParts, formatDate } from '@/lib/format';
import { useSite } from '@/lib/site';
import type { PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

type Tone = 'green' | 'gold' | 'red' | 'sky' | 'leaf' | 'violet';
interface Kpi { label: string; value: number; icon: IconName; tone: Tone; delta: number | null; deltaText: string }
interface Month { label: string; full: string; count: number; views: number; current: boolean }
interface Todo { text: string; href: string; red: boolean }
interface Popular { title: string; url: string; category: string | null; date: string | null; views: number }
interface AgendaItem { title: string; location: string | null; date: string }
interface Activity { title: string; verb: string; module: string; icon: IconName; tone: Tone; href: string; at: string | null }

interface Props {
    kpis: Kpi[];
    monthly: Month[];
    todos: Todo[];
    statuses: Record<string, number>;
    levels: Record<string, number>;
    categories: Record<string, number>;
    popular: Popular[];
    agenda: AgendaItem[];
    activities: Activity[];
}

const TONE: Record<Tone, string> = {
    green: 'bg-p/10 text-p',
    gold: 'bg-a/25 text-[#6b4e00]',
    red: 'bg-red-50 text-red-700',
    sky: 'bg-sky-50 text-sky-800',
    leaf: 'bg-emerald-50 text-emerald-800',
    violet: 'bg-violet-50 text-violet-700',
};
// Darker gold for lines and small marks: the theme gold alone is too light against paper.
const GOLD_INK = '#b98a1c';

const nf = new Intl.NumberFormat('id-ID');
const fmt = (n: number) => nf.format(n);
const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}rb` : fmt(n));

const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });
const ago = (iso: string | null) => {
    if (!iso) return '';
    let v = (new Date(iso).getTime() - Date.now()) / 1000;
    const steps: [number, Intl.RelativeTimeFormatUnit][] = [[60, 'second'], [60, 'minute'], [24, 'hour'], [30, 'day'], [12, 'month'], [Infinity, 'year']];
    for (const [size, unit] of steps) {
        if (Math.abs(v) < size) return rtf.format(Math.round(v), unit);
        v /= size;
    }
    return '';
};

const greeting = () => {
    const h = Number(new Intl.DateTimeFormat('id-ID', { hour: 'numeric', hour12: false, timeZone: 'Asia/Jakarta' }).format(new Date()));
    return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
};

/** Rounds an axis maximum up to 1, 2, 2.5 or 5 times a power of ten. */
const niceMax = (v: number) => {
    if (v <= 4) return 4;
    const p = 10 ** Math.floor(Math.log10(v));
    for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return Math.ceil(m * p);
    return v;
};

const CARD = 'rounded-2xl border border-ln bg-w shadow-[0_1px_2px_rgba(6,47,38,.04),0_4px_16px_rgba(6,47,38,.05)]';

function Card({ title, sub, action, children, className = '' }: { title: string; sub?: string; action?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`${CARD} p-5 sm:p-6 ${className}`}>
            <div className="mb-[18px] flex items-start justify-between gap-3">
                <div>
                    <h2 className="font-sans text-[1.0625rem] font-bold text-d">{title}</h2>
                    {sub && <p className="mt-0.5 text-[0.8125rem] text-m">{sub}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

/** Panel links stay in the panel; anything on the public site opens in a new tab. */
function SmartLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
    return href.startsWith('/admin')
        ? <Link href={href} className={className}>{children}</Link>
        : <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
}

function CornerLink({ href, label }: { href: string; label: string }) {
    return (
        <SmartLink href={href} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-m hover:bg-p/10 hover:text-p">
            <Icon name={href.startsWith('/admin') ? 'arrowRight' : 'external'} size={16} />
            <span className="sr-only">{label}</span>
        </SmartLink>
    );
}

/** Bars for posts published per month, a line for how often they were read. */
function NewsChart({ months }: { months: Month[] }) {
    const [tip, setTip] = useState<number | null>(null);
    const W = 720, H = 240, padL = 34, padR = 44, padT = 14, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxCount = niceMax(Math.max(...months.map((m) => m.count)));
    const maxViews = niceMax(Math.max(...months.map((m) => m.views)));
    const slot = plotW / Math.max(1, months.length);
    const barW = Math.min(30, slot * 0.5);
    const pts = months.map((m, i) => ({
        ...m,
        cx: padL + slot * i + slot / 2,
        barH: (plotH * m.count) / maxCount,
        ly: padT + plotH - (plotH * m.views) / maxViews,
    }));
    const line = pts.map((p) => `${p.cx},${p.ly}`).join(' ');
    const area = `M${pts[0].cx},${padT + plotH} L${pts.map((p) => `${p.cx},${p.ly}`).join(' L')} L${pts[pts.length - 1].cx},${padT + plotH} Z`;
    const active = tip !== null ? pts[tip] : null;

    return (
        <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik berita terbit dan pembaca per bulan" className="block h-auto w-full overflow-visible">
                <defs>
                    <linearGradient id="viewsFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="var(--a)" stopOpacity=".3" />
                        <stop offset="1" stopColor="var(--a)" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {[0, 1, 2, 3, 4].map((g) => {
                    const gy = padT + plotH - (plotH * g) / 4;
                    return (
                        <g key={g}>
                            <line x1={padL} x2={W - padR} y1={gy} y2={gy} stroke="var(--ln)" />
                            <text x={padL - 8} y={gy + 4} textAnchor="end" className="fill-m text-[11px]">{fmt((maxCount * g) / 4)}</text>
                            <text x={W - padR + 8} y={gy + 4} className="fill-m text-[11px]">{compact((maxViews * g) / 4)}</text>
                        </g>
                    );
                })}
                <path d={area} fill="url(#viewsFill)" />
                {pts.map((p, i) => (
                    <g key={p.full} tabIndex={0} className="outline-none" aria-label={`${p.full}: ${p.count} berita, ${fmt(p.views)} kali dibaca`}
                        onMouseEnter={() => setTip(i)} onFocus={() => setTip(i)} onMouseLeave={() => setTip(null)} onBlur={() => setTip(null)}>
                        <rect x={p.cx - slot / 2} y={padT} width={slot} height={plotH} rx={6} className={tip === i ? 'fill-p/5' : 'fill-transparent'} />
                        <rect x={p.cx - barW / 2} y={padT + plotH - p.barH} width={barW} height={Math.max(0, p.barH)} rx={5}
                            className={p.current || tip === i ? 'fill-p' : 'fill-p/30'} />
                        <text x={p.cx} y={H - 8} textAnchor="middle" className="fill-m text-[11px]">{p.label}</text>
                    </g>
                ))}
                <polyline points={line} fill="none" stroke={GOLD_INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" className="pointer-events-none" />
                {pts.map((p) => <circle key={p.full} cx={p.cx} cy={p.ly} r={3.5} fill="#fff" stroke={GOLD_INK} strokeWidth={2} className="pointer-events-none" />)}
            </svg>
            <div role="status" aria-live="polite"
                className={`pointer-events-none absolute top-2 z-10 min-w-[150px] -translate-x-1/2 rounded-[10px] bg-d px-3 py-2.5 text-[0.8125rem] leading-snug text-white shadow-xl transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}
                style={{ left: active ? `${(active.cx / W) * 100}%` : '50%' }}>
                {active && (
                    <>
                        <strong className="mb-1 block text-xs text-white/75">{active.full}</strong>
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-p align-middle ring-1 ring-white/40" />{active.count} berita terbit
                        <br />
                        <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-a align-middle" />{fmt(active.views)} kali dibaca
                    </>
                )}
            </div>
        </div>
    );
}

function Donut({ data, colors, caption }: { data: Record<string, number>; colors: Record<string, string>; caption: string }) {
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    const r = 52, circ = 2 * Math.PI * r;
    const segs = Object.entries(data).reduce<{ k: string; n: number; start: number }[]>((acc, [k, n]) => {
        const prev = acc[acc.length - 1];
        return [...acc, { k, n, start: prev ? prev.start + (total ? (circ * prev.n) / total : 0) : 0 }];
    }, []);
    return (
        <div className="flex flex-wrap items-center gap-5">
            <svg viewBox="0 0 140 140" role="img" aria-label={`Diagram ${caption}`} className="h-[150px] w-[150px] shrink-0">
                <circle cx={70} cy={70} r={r} fill="none" stroke="var(--t)" strokeWidth={16} />
                {total > 0 && segs.filter((s) => s.n).map((s) => {
                    const len = (circ * s.n) / total;
                    return (
                        <circle key={s.k} cx={70} cy={70} r={r} fill="none" stroke={colors[s.k]} strokeWidth={16}
                            strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-s.start} transform="rotate(-90 70 70)">
                            <title>{`${s.k}: ${s.n}`}</title>
                        </circle>
                    );
                })}
                <text x={70} y={72} textAnchor="middle" className="fill-d text-[26px] font-extrabold">{fmt(total)}</text>
                <text x={70} y={90} textAnchor="middle" className="fill-m text-[11px] font-semibold">{caption}</text>
            </svg>
            <ul className="flex min-w-[150px] flex-1 flex-col gap-2.5">
                {Object.entries(data).map(([k, n]) => (
                    <li key={k} className="flex items-center gap-2 text-sm">
                        <i className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: colors[k] }} />
                        {k}
                        <b className="ml-auto tabular-nums text-d">
                            {fmt(n)}<span className="font-semibold text-m"> · {total ? Math.round((n / total) * 100) : 0}%</span>
                        </b>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function HBars({ data, gold = false }: { data: Record<string, number>; gold?: boolean }) {
    const max = Math.max(1, ...Object.values(data));
    return (
        <ul className="flex flex-col gap-[13px]">
            {Object.entries(data).map(([k, n]) => (
                <li key={k}>
                    <div className="mb-1.5 flex justify-between gap-2.5 text-sm">
                        <span className="truncate">{k}</span>
                        <b className="tabular-nums text-d">{fmt(n)}</b>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-t">
                        <div className={`h-full rounded-full ${gold ? 'bg-a' : 'bg-p'}`} style={{ width: `${Math.round((n / max) * 100)}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

const Muted = ({ children }: { children: ReactNode }) => <p className="text-[0.9375rem] text-m">{children}</p>;

export default function Dashboard({ kpis, monthly, todos, statuses, levels, categories, popular, agenda, activities }: Props) {
    const { auth } = usePage<PageProps>().props;
    const { text } = useSite();
    const firstName = (auth.user?.name ?? '').split(' ')[0];
    const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date());
    const yearCount = monthly.reduce((a, m) => a + m.count, 0);
    const yearViews = monthly.reduce((a, m) => a + m.views, 0);
    const best = [...monthly].sort((a, b) => b.count - a.count)[0];
    const canSettings = auth.user?.permissions?.includes('settings.manage');
    const can = (p: string) => !!auth.user?.permissions?.includes(p);
    const quick = ([
        can('posts.manage') && { href: route('admin.posts.create'), icon: 'pencil', label: 'Tulis berita' },
        can('content.manage') && { href: route('admin.resource.create', 'agenda'), icon: 'calendar', label: 'Tambah agenda' },
        can('gallery.manage') && { href: route('admin.albums.create'), icon: 'image', label: 'Buat album foto' },
        can('announcements.manage') && { href: route('admin.resource.create', 'pengumuman'), icon: 'alert', label: 'Buat pengumuman' },
        canSettings && { href: route('admin.settings.index'), icon: 'sliders', label: 'Pengaturan madrasah' },
        { href: route('profile.edit'), icon: 'key', label: 'Akun & kata sandi' },
    ].filter(Boolean) as { href: string; icon: IconName; label: string }[]).slice(0, 4);

    return (
        <AdminLayout title="Dashboard" hideTitle>
            <div className="flex flex-col gap-6 lg:gap-[30px]">
                <section className="on-dark relative flex flex-col gap-[18px] overflow-hidden rounded-[20px] bg-gradient-to-br from-p via-[#0a4a3c] to-d p-[22px] text-white md:flex-row md:items-center md:justify-between md:px-[34px] md:py-[30px]">
                    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,rgba(227,185,79,.38),transparent_70%)]" />
                    <div className="relative min-w-0">
                        <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-white/80">Dashboard Pengelola · {today}</p>
                        <h1 className="mt-1 font-sans text-[clamp(1.5rem,1.1rem+1.8vw,2.4rem)] font-extrabold leading-tight text-white">
                            {greeting()}, {firstName}
                        </h1>
                        <p className="mt-2 max-w-[640px] text-[0.9375rem] text-white/85">
                            Ringkasan konten website {text('site_full_name') || text('site_name')}: berita, prestasi, galeri, dan agenda madrasah.
                        </p>
                    </div>
                    <div className="relative flex flex-wrap gap-2.5">
                        {canSettings && (
                            <Link href={route('admin.settings.index')} className="btn bg-a px-[18px] text-d hover:brightness-95">
                                <Icon name="sliders" size={18} />
                                Pengaturan
                            </Link>
                        )}
                        <a href="/" target="_blank" rel="noopener noreferrer" className="btn border border-white/40 bg-white/10 px-[18px] text-white hover:bg-white/20">
                            <Icon name="eye" size={18} />
                            Lihat website
                        </a>
                    </div>
                </section>

                <ul aria-label="Ringkasan angka" className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-6 xl:gap-4">
                    {kpis.map((k) => (
                        <li key={k.label} className={`${CARD} flex flex-col gap-1 p-[18px]`}>
                            <span className={`mb-2 flex h-[42px] w-[42px] items-center justify-center rounded-xl ${TONE[k.tone]}`}>
                                <Icon name={k.icon} />
                            </span>
                            <span className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] font-extrabold leading-tight tabular-nums text-d">{fmt(k.value)}</span>
                            <span className="text-sm font-semibold text-m">{k.label}</span>
                            <span className={`mt-1.5 inline-flex flex-wrap items-center gap-1 text-xs font-bold ${k.delta ? 'text-p' : 'text-m'}`}>
                                {k.delta ? <Icon name="trending" size={14} /> : null}
                                {k.delta !== null && `+${fmt(k.delta)}`} {k.deltaText}
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="grid gap-5">
                    <Card title="Statistik berita 12 bulan terakhir" sub="Jumlah berita terbit per bulan dan total pembacanya"
                        action={
                            <div aria-hidden="true" className="hidden flex-wrap gap-3.5 text-[0.8125rem] font-semibold text-m sm:flex">
                                <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] bg-p align-[-1px]" />Berita terbit</span>
                                <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px] align-[-1px]" style={{ background: GOLD_INK }} />Pembaca</span>
                            </div>
                        }>
                        <NewsChart months={monthly} />
                        <div className="mt-[18px] grid grid-cols-3 gap-3 border-t border-ln pt-4">
                            <div><b className="block text-[1.1875rem] font-extrabold tabular-nums text-d">{fmt(yearCount)}</b><span className="text-xs font-semibold text-m">Berita dalam 12 bulan</span></div>
                            <div><b className="block text-[1.1875rem] font-extrabold tabular-nums text-d">{fmt(yearViews)}</b><span className="text-xs font-semibold text-m">Kali dibaca</span></div>
                            <div><b className="block text-[1.1875rem] font-extrabold text-d">{best && best.count ? best.full : '-'}</b><span className="text-xs font-semibold text-m">Bulan paling produktif</span></div>
                        </div>
                    </Card>
                        <Card title="Akses cepat">
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                {quick.map((q) => (
                                    <Link key={q.label} href={q.href}
                                        className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-ln p-3 text-center text-sm font-semibold text-d transition-colors hover:border-p hover:bg-p/10 hover:text-p">
                                        <Icon name={q.icon} />{q.label}
                                    </Link>
                                ))}
                            </div>
                        </Card>
                    </div>

                    <div className="grid gap-5">
                        <Card title="Perlu tindakan">
                            {todos.length ? (
                                <div className="flex flex-col gap-2.5">
                                    {todos.map((t) => (
                                        <SmartLink key={t.text} href={t.href}
                                            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold ${
                                                t.red ? 'border-red-200 bg-red-50 text-red-800 hover:bg-red-100' : 'border-a/60 bg-a/15 text-[#5a4200] hover:bg-a/25'
                                            }`}>
                                            <Icon name="alert" size={18} className="mt-px shrink-0" />
                                            <span>{t.text}</span>
                                        </SmartLink>
                                    ))}
                                </div>
                            ) : (
                                <p className="flex items-center gap-2 text-sm font-semibold text-p"><Icon name="check" size={18} />Semua beres, tidak ada yang perlu ditindaklanjuti.</p>
                            )}
                        </Card>

                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    <Card title="Status berita" sub="Tayang, terjadwal, dan draf" action={<CornerLink href={can('posts.manage') ? route('admin.posts.index', undefined, false) : '/berita'} label="Kelola berita" />}>
                        <Donut data={statuses} caption="berita" colors={{ Tayang: 'var(--p)', Terjadwal: GOLD_INK, Draf: 'var(--m)' }} />
                    </Card>
                    <Card title="Prestasi per tingkat" sub={`Total ${fmt(Object.values(levels).reduce((a, b) => a + b, 0))} prestasi tercatat`}>
                        {Object.keys(levels).length ? <HBars data={levels} /> : <Muted>Belum ada prestasi tercatat.</Muted>}
                    </Card>
                    <Card title="Berita per kategori" sub="Berita yang sedang tayang" className="md:col-span-2 xl:col-span-1">
                        {Object.keys(categories).length ? <HBars data={categories} gold /> : <Muted>Belum ada berita tayang.</Muted>}
                    </Card>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    <Card title="Berita terpopuler" sub="Paling banyak dibaca">
                        {popular.length ? (
                            <ol>
                                {popular.map((p, i) => (
                                    <li key={p.url} className="flex items-center gap-3 border-t border-ln py-[11px] first:border-t-0 first:pt-0">
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[0.8125rem] font-extrabold ${i === 0 ? 'bg-a text-d' : 'bg-t text-m'}`}>{i + 1}</span>
                                        <span className="min-w-0 flex-1">
                                            <a href={p.url} target="_blank" rel="noopener noreferrer" title={p.title} className="block truncate text-sm font-semibold text-d hover:text-p">{p.title}</a>
                                            <small className="text-xs text-m">{[p.category, formatDate(p.date)].filter(Boolean).join(' · ')}</small>
                                        </span>
                                        <span className="whitespace-nowrap text-sm font-extrabold tabular-nums text-d">{fmt(p.views)}</span>
                                    </li>
                                ))}
                            </ol>
                        ) : <Muted>Belum ada berita.</Muted>}
                    </Card>

                    <Card title="Agenda mendatang" sub="Kegiatan terdekat di kalender">
                        {agenda.length ? (
                            <ul>
                                {agenda.map((a) => {
                                    const d = dateParts(a.date);
                                    return (
                                        <li key={a.title + a.date} className="flex items-start gap-3.5 border-t border-ln py-[13px] first:border-t-0 first:pt-0">
                                            <span className="flex w-[46px] shrink-0 flex-col items-center rounded-[11px] bg-p/10 py-1.5 leading-tight text-p">
                                                <b className="text-lg font-extrabold">{d.day}</b>
                                                <small className="text-[11px] font-bold uppercase">{d.month}</small>
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block text-sm font-semibold text-d">{a.title}</span>
                                                <small className="text-xs text-m">{[d.year, a.location].filter(Boolean).join(' · ')}</small>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : <Muted>Belum ada agenda mendatang.</Muted>}
                    </Card>

                    <Card title="Aktivitas terbaru" sub="Perubahan konten terakhir" className="md:col-span-2 xl:col-span-1">
                        {activities.length ? (
                            <ul>
                                {activities.map((a) => (
                                    <li key={a.module + a.title + a.at} className="flex items-start gap-3.5 border-t border-ln py-[13px] first:border-t-0 first:pt-0">
                                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] ${TONE[a.tone]}`}><Icon name={a.icon} size={18} /></span>
                                        <span className="min-w-0 flex-1">
                                            <SmartLink href={a.href} className="block text-sm font-semibold text-d [overflow-wrap:anywhere] hover:text-p">
                                                {a.verb}: {a.title.length > 60 ? `${a.title.slice(0, 60)}...` : a.title}
                                            </SmartLink>
                                            <small className="mt-0.5 block text-xs text-m">{ago(a.at)} · {a.module}</small>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : <Muted>Belum ada aktivitas.</Muted>}
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
