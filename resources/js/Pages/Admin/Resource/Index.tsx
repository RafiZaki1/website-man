import Icon from '@/Components/Icon';
import { Badge, BTN_PRIMARY, deleteWithConfirm, fmtDate, IconButton, Pager, Panel, SearchBox } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import type { Paginated } from '@/types';
import { Link } from '@inertiajs/react';

interface Column { key: string; label: string; type: 'text' | 'image' | 'bool' | 'date' | 'datetime' | 'badge' }
interface Def { key: string; label: string; singular: string; creatable: boolean; columns: Column[] }
interface Row { id: number; cells: Record<string, string | number | boolean | null>; view: string | null }

const BADGE_LABEL: Record<string, string> = {
    kota: 'Kota', kabupaten: 'Kabupaten', provinsi: 'Provinsi', nasional: 'Nasional', internasional: 'Internasional',
    guru: 'Guru', tendik: 'Tendik', pimpinan: 'Pimpinan', unggulan: 'Unggulan', bidang: 'Bidang',
    utama: 'Utama', publik: 'Publik', header: 'Header', topbar: 'Bar atas', footer: 'Footer',
};

function Cell({ col, value }: { col: Column; value: Row['cells'][string] }) {
    switch (col.type) {
        case 'image':
            return value ? <img src={String(value)} alt="" loading="lazy" className="h-12 w-[68px] rounded-lg bg-t object-cover" /> : <span className="flex h-12 w-[68px] items-center justify-center rounded-lg bg-t text-m"><Icon name="image" size={18} /></span>;
        case 'bool':
            return value ? <Badge tone="green">{col.key === 'is_active' || col.key === 'is_published' ? 'Tampil' : 'Ya'}</Badge> : <Badge tone="gray">{col.key === 'is_active' || col.key === 'is_published' ? 'Disembunyikan' : 'Tidak'}</Badge>;
        case 'date':
            return <span className="whitespace-nowrap tabular-nums">{fmtDate(value as string | null)}</span>;
        case 'datetime':
            return <span className="whitespace-nowrap tabular-nums">{fmtDate(value as string | null, true)}</span>;
        case 'badge':
            return value ? <Badge tone="blue">{BADGE_LABEL[String(value)] ?? String(value)}</Badge> : <span className="text-m">-</span>;
        default:
            return value === null || value === '' ? <span className="text-m">-</span> : <span className="line-clamp-2 [overflow-wrap:anywhere]">{String(value)}</span>;
    }
}

export default function ResourceIndex({ def, items, q }: { def: Def; items: Paginated<Row>; q: string }) {
    const first = def.columns.find((c) => c.type === 'text');

    return (
        <AdminLayout title={def.label} subtitle={`${items.total} ${def.singular} tercatat`}
            actions={def.creatable && (
                <Link href={route('admin.resource.create', def.key)} className={BTN_PRIMARY}><Icon name="plus" size={18} />Tambah {def.singular}</Link>
            )}>
            <Panel className="overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ln px-4 py-3.5 sm:px-[18px] sm:py-4">
                    <SearchBox value={q} placeholder={`Cari ${def.singular}...`} />
                    <span className="text-sm font-semibold text-m">{items.total} data</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left">
                        <thead>
                            <tr className="bg-g">
                                {def.columns.map((c) => (
                                    <th key={c.key} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-[0.06em] text-m">{c.label}</th>
                                ))}
                                <th scope="col" className="px-4 py-3 text-right text-xs font-bold uppercase tracking-[0.06em] text-m">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.data.length === 0 && (
                                <tr>
                                    <td colSpan={def.columns.length + 1} className="px-4 py-12 text-center text-m">
                                        {q ? <>Tidak ada {def.singular} yang cocok dengan "{q}".</> : <>Belum ada {def.singular}.</>}
                                    </td>
                                </tr>
                            )}
                            {items.data.map((row) => (
                                <tr key={row.id} className="border-t border-ln align-middle hover:bg-g/60">
                                    {def.columns.map((c) => (
                                        <td key={c.key} className="px-4 py-3.5 text-sm">
                                            {c === first ? (
                                                <Link href={route('admin.resource.edit', [def.key, row.id])} className="font-semibold text-d hover:text-p hover:underline">
                                                    <Cell col={c} value={row.cells[c.key]} />
                                                </Link>
                                            ) : (
                                                <Cell col={c} value={row.cells[c.key]} />
                                            )}
                                        </td>
                                    ))}
                                    <td className="px-4 py-3.5">
                                        <div className="flex items-center justify-end gap-0.5">
                                            {row.view && <IconButton icon="eye" label="Lihat di situs" href={row.view} external />}
                                            <IconButton icon="pencil" label={`Ubah ${def.singular}`} href={route('admin.resource.edit', [def.key, row.id])} />
                                            <IconButton icon="trash" label={`Hapus ${def.singular}`} danger onClick={() => deleteWithConfirm(route('admin.resource.destroy', [def.key, row.id]), def.singular)} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {items.total > 0 && (
                    <div className="border-t border-ln px-4 py-3.5 sm:px-[18px]">
                        <Pager links={items.links} from={items.from} to={items.to} total={items.total} />
                    </div>
                )}
            </Panel>
        </AdminLayout>
    );
}
