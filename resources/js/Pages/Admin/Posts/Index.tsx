import Icon from '@/Components/Icon';
import { Badge, BTN_PRIMARY, deleteWithConfirm, fmtDate, IconButton, INPUT, Pager, Panel, SearchBox } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import type { Paginated } from '@/types';
import { Link, router } from '@inertiajs/react';

interface Row {
    id: number;
    title: string;
    url: string;
    image: string | null;
    category: string | null;
    state: 'tayang' | 'terjadwal' | 'draf';
    published_at: string | null;
    views: number;
    is_featured: boolean;
}
interface Props {
    posts: Paginated<Row>;
    filters: { q: string; status: string; kategori: string };
    categories: { id: number; name: string }[];
    counts: Record<'semua' | 'tayang' | 'terjadwal' | 'draf', number>;
}

const STATE = { tayang: ['green', 'Tayang'], terjadwal: ['gold', 'Terjadwal'], draf: ['gray', 'Draf'] } as const;

export default function PostsIndex({ posts, filters, categories, counts }: Props) {
    const go = (next: Partial<Props['filters']>) =>
        router.get(route('admin.posts.index'), Object.fromEntries(Object.entries({ ...filters, ...next }).filter(([, v]) => v)), { preserveState: true, replace: true });

    const tabs: [string, string, number][] = [['', 'Semua', counts.semua], ['tayang', 'Tayang', counts.tayang], ['terjadwal', 'Terjadwal', counts.terjadwal], ['draf', 'Draf', counts.draf]];

    return (
        <AdminLayout title="Berita" subtitle="Tulis, jadwalkan, dan sunting kabar madrasah."
            actions={<Link href={route('admin.posts.create')} className={BTN_PRIMARY}><Icon name="plus" size={18} />Tulis berita</Link>}>
            <Panel className="overflow-hidden">
                <div className="flex flex-wrap gap-1 border-b border-ln px-3 pt-3 sm:px-[18px]" role="group" aria-label="Saring status">
                    {tabs.map(([key, label, n]) => {
                        const on = filters.status === key;
                        return (
                            <button key={key || 'all'} type="button" aria-pressed={on} onClick={() => go({ status: key })}
                                className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-semibold ${on ? 'border-p text-p' : 'border-transparent text-m hover:text-d'}`}>
                                {label}<span className={`rounded-full px-2 text-xs ${on ? 'bg-p/10' : 'bg-t'}`}>{n}</span>
                            </button>
                        );
                    })}
                </div>
                <div className="flex flex-wrap items-center gap-2.5 border-b border-ln px-4 py-3.5 sm:px-[18px]">
                    <SearchBox value={filters.q} placeholder="Cari judul berita..." extra={{ status: filters.status, kategori: filters.kategori }} />
                    <label htmlFor="f-kat" className="sr-only">Kategori</label>
                    <select id="f-kat" value={filters.kategori} onChange={(e) => go({ kategori: e.target.value })} className={`${INPUT} min-h-[42px] pr-9 sm:w-[220px]`}>
                        <option value="">Semua kategori</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {(filters.q || filters.kategori) && (
                        <button type="button" onClick={() => router.get(route('admin.posts.index'), filters.status ? { status: filters.status } : {})} className="min-h-11 px-2 text-sm font-semibold text-p underline underline-offset-4">
                            Hapus saringan
                        </button>
                    )}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left">
                        <thead>
                            <tr className="bg-g">
                                {['Berita', 'Kategori', 'Status', 'Terbit', 'Dibaca'].map((h) => (
                                    <th key={h} scope="col" className={`whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-[0.06em] text-m ${h === 'Dibaca' ? 'text-right' : ''}`}>{h}</th>
                                ))}
                                <th scope="col" className="px-4 py-3 text-right text-xs font-bold uppercase tracking-[0.06em] text-m">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {posts.data.length === 0 && (
                                <tr><td colSpan={6} className="px-4 py-12 text-center text-m">Tidak ada berita yang cocok dengan saringan ini.</td></tr>
                            )}
                            {posts.data.map((p) => (
                                <tr key={p.id} className="border-t border-ln hover:bg-g/60">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {p.image ? <img src={p.image} alt="" loading="lazy" className="h-12 w-[68px] shrink-0 rounded-lg bg-t object-cover" />
                                                : <span className="flex h-12 w-[68px] shrink-0 items-center justify-center rounded-lg bg-t text-m"><Icon name="image" size={18} /></span>}
                                            <span className="min-w-0">
                                                <Link href={route('admin.posts.edit', p.id)} className="line-clamp-2 text-sm font-semibold text-d hover:text-p hover:underline">{p.title}</Link>
                                                {p.is_featured && <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#7a5a00]"><Icon name="star" size={13} />Kabar utama</span>}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm">{p.category ?? <span className="text-m">-</span>}</td>
                                    <td className="px-4 py-3"><Badge tone={STATE[p.state][0]}>{STATE[p.state][1]}</Badge></td>
                                    <td className="whitespace-nowrap px-4 py-3 text-sm tabular-nums">{fmtDate(p.published_at, true)}</td>
                                    <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums">{p.views.toLocaleString('id-ID')}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-0.5">
                                            {p.state === 'tayang' && <IconButton icon="eye" label="Lihat di situs" href={p.url} external />}
                                            <IconButton icon="pencil" label="Ubah berita" href={route('admin.posts.edit', p.id)} />
                                            <IconButton icon="trash" label="Hapus berita" danger onClick={() => deleteWithConfirm(route('admin.posts.destroy', p.id), `berita "${p.title}"`)} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {posts.total > 0 && <div className="border-t border-ln px-4 py-3.5 sm:px-[18px]"><Pager links={posts.links} from={posts.from} to={posts.to} total={posts.total} /></div>}
            </Panel>
        </AdminLayout>
    );
}
