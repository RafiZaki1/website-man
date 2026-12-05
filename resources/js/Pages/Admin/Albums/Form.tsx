import Icon from '@/Components/Icon';
import { BTN_GHOST, BTN_PRIMARY, CARD, deleteWithConfirm, IconButton, INPUT, LABEL, Toggle } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

interface Album { id: number | null; title: string; slug: string; description: string; date: string; is_published: boolean; is_mahad: boolean; cover: string | null }
interface Photo { id: number; path: string; src: string; caption: string }

export default function AlbumForm({ album, photos }: { album: Album; photos: Photo[] }) {
    const editing = album.id !== null;
    const form = useForm({ title: album.title, slug: album.slug, description: album.description, date: album.date, is_published: album.is_published, is_mahad: album.is_mahad });
    const { data, setData, errors, processing } = form;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) form.put(route('admin.albums.update', album.id!), { preserveScroll: true });
        else form.post(route('admin.albums.store'));
    };

    return (
        <AdminLayout title={editing ? album.title || 'Ubah album' : 'Buat album'}
            actions={editing && album.slug && <a href="/galeri" target="_blank" rel="noopener noreferrer" className={BTN_GHOST}><Icon name="eye" size={18} />Lihat galeri</a>}>
            <Link href={route('admin.albums.index')} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-m hover:text-p">
                <Icon name="arrowLeft" size={16} />Kembali ke galeri
            </Link>
            <div className="grid items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
                <form onSubmit={submit} noValidate className={`${CARD} space-y-[18px] p-5 sm:p-6 xl:sticky xl:top-6`}>
                    <h2 className="font-sans text-[1.0625rem] font-bold">Detail album</h2>
                    <div>
                        <label htmlFor="title" className={LABEL}>Judul <span className="text-red-700" aria-hidden="true">*</span></label>
                        <input id="title" value={data.title} onChange={(e) => setData('title', e.target.value)} aria-invalid={!!errors.title} className={INPUT} />
                        {errors.title && <p className="mt-1.5 text-[0.8125rem] font-semibold text-red-700">{errors.title}</p>}
                    </div>
                    <div>
                        <label htmlFor="date" className={LABEL}>Tanggal kegiatan</label>
                        <input id="date" type="date" value={data.date} onChange={(e) => setData('date', e.target.value)} className={INPUT} />
                    </div>
                    <div>
                        <label htmlFor="description" className={LABEL}>Keterangan</label>
                        <textarea id="description" rows={3} value={data.description} onChange={(e) => setData('description', e.target.value)} className={`${INPUT} leading-relaxed`} />
                    </div>
                    <div>
                        <label htmlFor="pub" className={LABEL}>Status</label>
                        <Toggle id="pub" checked={data.is_published} onChange={(v) => setData('is_published', v)} on="Tampil di situs" off="Disembunyikan" />
                    </div>
                    <div>
                        <label htmlFor="mahad" className={LABEL}>Album Ma'had</label>
                        <Toggle id="mahad" checked={data.is_mahad} onChange={(v) => setData('is_mahad', v)} on="Kegiatan Ma'had Fazat" off="Kegiatan madrasah" />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-ln pt-4">
                        {editing ? (
                            <button type="button" onClick={() => deleteWithConfirm(route('admin.albums.destroy', album.id!), 'album ini beserta semua fotonya')}
                                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                                <Icon name="trash" size={18} />Hapus
                            </button>
                        ) : <span />}
                        <button type="submit" disabled={processing} className={BTN_PRIMARY}><Icon name="check" size={18} />{editing ? 'Simpan' : 'Buat album'}</button>
                    </div>
                </form>

                {editing ? <PhotoManager albumId={album.id!} cover={album.cover} photos={photos} /> : (
                    <div className={`${CARD} p-8 text-center text-m`}>Simpan detail album dulu, lalu foto-foto bisa diunggah di sini.</div>
                )}
            </div>
        </AdminLayout>
    );
}

function PhotoManager({ albumId, cover, photos }: { albumId: number; cover: string | null; photos: Photo[] }) {
    const [list, setList] = useState(photos);
    const [dirty, setDirty] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const input = useRef<HTMLInputElement>(null);
    useEffect(() => { setList(photos); setDirty(false); }, [photos]);

    const upload = (files: FileList | null) => {
        if (!files?.length) return;
        setUploadError(null);
        router.post(route('admin.albums.upload', albumId), { files: Array.from(files) }, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setUploading(true),
            onFinish: () => { setUploading(false); if (input.current) input.current.value = ''; },
            onError: (e) => setUploadError(Object.values(e)[0] ?? 'Unggahan gagal.'),
        });
    };
    const move = (i: number, d: -1 | 1) => {
        const j = i + d;
        if (j < 0 || j >= list.length) return;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        setList(next);
        setDirty(true);
    };
    const save = () => router.put(route('admin.albums.photos', albumId), { photos: list.map((p) => ({ id: p.id, caption: p.caption })) }, { preserveScroll: true });

    return (
        <section className={`${CARD} p-5 sm:p-6`} aria-labelledby="photos-t">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 id="photos-t" className="font-sans text-[1.0625rem] font-bold">Foto ({list.length})</h2>
                    <p className="text-[0.8125rem] text-m">Unggah sampai 20 foto sekaligus, masing-masing maksimal 8 MB.</p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    {dirty && <button type="button" onClick={save} className={BTN_PRIMARY}><Icon name="check" size={18} />Simpan keterangan & urutan</button>}
                    <button type="button" onClick={() => input.current?.click()} disabled={uploading} className={dirty ? BTN_GHOST : BTN_PRIMARY}>
                        <Icon name="plus" size={18} />{uploading ? 'Mengunggah...' : 'Unggah foto'}
                    </button>
                    <input ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" aria-label="Pilih foto" onChange={(e) => upload(e.target.files)} />
                </div>
            </div>
            {uploadError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{uploadError}</p>}
            {list.length === 0 ? (
                <button type="button" onClick={() => input.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-ln bg-g/50 px-6 py-14 text-m hover:border-p hover:text-p">
                    <Icon name="image" size={32} />Belum ada foto. Klik untuk mengunggah.
                </button>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {list.map((p, i) => (
                        <li key={p.id} className="overflow-hidden rounded-xl border border-ln bg-white">
                            <div className="relative aspect-[4/3] bg-t">
                                <img src={p.src} alt={p.caption} loading="lazy" className="h-full w-full object-cover" />
                                {cover === p.path && <span className="absolute left-2 top-2 rounded-full bg-a px-2.5 py-0.5 text-xs font-bold text-d">Sampul</span>}
                            </div>
                            <div className="space-y-2 p-3">
                                <label htmlFor={`cap-${p.id}`} className="sr-only">Keterangan foto {i + 1}</label>
                                <input id={`cap-${p.id}`} value={p.caption} placeholder="Keterangan foto"
                                    onChange={(e) => { setList(list.map((x) => (x.id === p.id ? { ...x, caption: e.target.value } : x))); setDirty(true); }}
                                    className={`${INPUT} min-h-10 text-sm`} />
                                <div className="flex items-center justify-between">
                                    <div className="flex">
                                        <IconButton icon="arrowLeft" label="Geser ke kiri" onClick={() => move(i, -1)} />
                                        <IconButton icon="arrowRight" label="Geser ke kanan" onClick={() => move(i, 1)} />
                                    </div>
                                    <div className="flex">
                                        {cover !== p.path && <IconButton icon="star" label="Jadikan sampul" onClick={() => router.put(route('admin.albums.cover', [albumId, p.id]), {}, { preserveScroll: true })} />}
                                        <IconButton icon="trash" label="Hapus foto" danger onClick={() => deleteWithConfirm(route('admin.albums.photos.destroy', [albumId, p.id]), 'foto ini')} />
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
