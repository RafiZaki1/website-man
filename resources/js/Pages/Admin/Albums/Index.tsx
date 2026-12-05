import Icon from '@/Components/Icon';
import { Badge, BTN_PRIMARY, CARD, fmtDate, Pager, Panel, SearchBox } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import type { Paginated } from '@/types';
import { Link } from '@inertiajs/react';

interface Album { id: number; title: string; date: string | null; cover: string | null; photos_count: number; is_published: boolean; is_mahad: boolean }

export default function AlbumsIndex({ albums, q }: { albums: Paginated<Album>; q: string }) {
    return (
        <AdminLayout title="Galeri" subtitle="Album foto kegiatan madrasah."
            actions={<Link href={route('admin.albums.create')} className={BTN_PRIMARY}><Icon name="plus" size={18} />Buat album</Link>}>
            <Panel className="mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-[18px]">
                <SearchBox value={q} placeholder="Cari album..." />
                <span className="text-sm font-semibold text-m">{albums.total} album</span>
            </Panel>
            {albums.data.length === 0 ? (
                <Panel className="px-6 py-14 text-center text-m">
                    {q ? <>Tidak ada album yang cocok dengan "{q}".</> : <>Belum ada album. <Link href={route('admin.albums.create')} className="font-semibold text-p underline">Buat album pertama</Link>.</>}
                </Panel>
            ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {albums.data.map((a) => (
                        <li key={a.id}>
                            <Link href={route('admin.albums.edit', a.id)} className={`${CARD} group block overflow-hidden transition-shadow hover:shadow-lg`}>
                                <div className="aspect-[4/3] bg-t">
                                    {a.cover ? <img src={a.cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                                        : <span className="flex h-full items-center justify-center text-m"><Icon name="image" size={32} /></span>}
                                </div>
                                <div className="p-4">
                                    <h2 className="font-sans text-base font-bold text-d group-hover:text-p group-hover:underline">{a.title}</h2>
                                    <p className="mt-1 text-sm text-m">{a.photos_count} foto · {fmtDate(a.date)}</p>
                                    <p className="mt-2.5 flex flex-wrap gap-1.5">
                                        {a.is_published ? <Badge tone="green">Tampil</Badge> : <Badge>Disembunyikan</Badge>}
                                        {a.is_mahad && <Badge tone="blue">Ma'had</Badge>}
                                    </p>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            {albums.last_page > 1 && <div className="mt-5"><Pager links={albums.links} from={albums.from} to={albums.to} total={albums.total} /></div>}
        </AdminLayout>
    );
}
