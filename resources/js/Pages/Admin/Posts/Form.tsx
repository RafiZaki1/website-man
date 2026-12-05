import Icon from '@/Components/Icon';
import RichText from '@/Components/Admin/RichText';
import { Badge, BTN_GHOST, BTN_PRIMARY, CARD, deleteWithConfirm, INPUT, LABEL, Toggle, UploadInput } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';

interface Post {
    id: number | null;
    title: string;
    slug: string;
    category_id: string;
    excerpt: string;
    body: string;
    status: 'draft' | 'published' | 'scheduled';
    published_at: string;
    is_featured: boolean;
    image: string | null;
    source_url: string | null;
    url: string | null;
    state: 'tayang' | 'terjadwal' | 'draf' | null;
    views: number;
}

const STATE = { tayang: ['green', 'Sedang tayang'], terjadwal: ['gold', 'Terjadwal'], draf: ['gray', 'Draf'] } as const;

function Err({ id, msg }: { id: string; msg?: string }) {
    return msg ? <p id={id} className="mt-1.5 text-[0.8125rem] font-semibold text-red-700">{msg}</p> : null;
}

function Side({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className={`${CARD} p-5`}>
            <h2 className="mb-4 font-sans text-[0.9375rem] font-bold text-d">{title}</h2>
            <div className="space-y-4">{children}</div>
        </section>
    );
}

export default function PostForm({ post, categories }: { post: Post; categories: { id: number; name: string }[] }) {
    const editing = post.id !== null;
    const form = useForm({
        title: post.title,
        slug: post.slug,
        category_id: post.category_id,
        excerpt: post.excerpt,
        body: post.body,
        status: post.status,
        published_at: post.published_at,
        is_featured: post.is_featured,
        image_file: null as File | null,
        image_remove: false,
    });
    const { data, setData, errors, processing } = form;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.transform((d) => ({ ...d, _method: 'put' }));
            form.post(route('admin.posts.update', post.id!), { forceFormData: true, preserveScroll: true });
        } else {
            form.post(route('admin.posts.store'), { forceFormData: true, preserveScroll: true });
        }
    };

    const words = data.body.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    const save = data.status === 'draft' ? 'Simpan draf' : data.status === 'scheduled' ? 'Jadwalkan' : editing ? 'Simpan perubahan' : 'Terbitkan';

    return (
        <AdminLayout title={editing ? 'Ubah berita' : 'Tulis berita'}
            actions={post.url && post.state === 'tayang' && <a href={post.url} target="_blank" rel="noopener noreferrer" className={BTN_GHOST}><Icon name="eye" size={18} />Lihat di situs</a>}>
            <Link href={route('admin.posts.index')} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-m hover:text-p">
                <Icon name="arrowLeft" size={16} />Kembali ke daftar berita
            </Link>
            {Object.keys(errors).length > 0 && (
                <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">Periksa kembali isian yang ditandai merah.</p>
            )}
            <form onSubmit={submit} noValidate className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className={`${CARD} space-y-[18px] p-5 sm:p-7`}>
                    <div>
                        <label htmlFor="title" className={LABEL}>Judul <span className="text-red-700" aria-hidden="true">*</span></label>
                        <input id="title" type="text" value={data.title} onChange={(e) => setData('title', e.target.value)} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-err' : undefined}
                            className={`${INPUT} min-h-[52px] text-lg font-semibold`} placeholder="Judul berita" />
                        <Err id="title-err" msg={errors.title} />
                    </div>
                    <div>
                        <label htmlFor="body" className={LABEL}>Isi berita</label>
                        <RichText id="body" value={data.body} onChange={(v) => setData('body', v)} invalid={!!errors.body} />
                        <p className="mt-1.5 text-[0.8125rem] text-m">{words.toLocaleString('id-ID')} kata · sekitar {Math.max(1, Math.round(words / 200))} menit baca</p>
                        <Err id="body-err" msg={errors.body} />
                    </div>
                    <div>
                        <label htmlFor="excerpt" className={LABEL}>Ringkasan</label>
                        <textarea id="excerpt" rows={3} value={data.excerpt} onChange={(e) => setData('excerpt', e.target.value)} aria-describedby="excerpt-hint"
                            className={`${INPUT} leading-relaxed`} />
                        <p id="excerpt-hint" className="mt-1.5 text-[0.8125rem] text-m">Tampil di kartu berita dan hasil pencarian. Kosong = diambil dari awal isi. {data.excerpt.length}/500</p>
                        <Err id="excerpt-err" msg={errors.excerpt} />
                    </div>
                </div>

                <div className="space-y-5 xl:sticky xl:top-6">
                    <Side title="Terbit">
                        {post.state && <p className="flex items-center gap-2 text-sm text-m">Status sekarang: <Badge tone={STATE[post.state][0]}>{STATE[post.state][1]}</Badge></p>}
                        <fieldset>
                            <legend className={LABEL}>Simpan sebagai</legend>
                            <div className="grid grid-cols-3 gap-1 rounded-[10px] bg-t p-1">
                                {([['draft', 'Draf'], ['published', 'Tayang'], ['scheduled', 'Jadwal']] as const).map(([v, l]) => (
                                    <label key={v} className={`flex min-h-10 cursor-pointer items-center justify-center rounded-lg text-sm font-bold ${data.status === v ? 'bg-white text-p shadow-sm' : 'text-m'}`}>
                                        <input type="radio" name="status" value={v} checked={data.status === v} onChange={() => setData('status', v)} className="sr-only" />
                                        {l}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <div>
                            <label htmlFor="published_at" className={LABEL}>{data.status === 'scheduled' ? 'Tayang pada' : 'Tanggal terbit'}</label>
                            <input id="published_at" type="datetime-local" value={data.published_at} onChange={(e) => setData('published_at', e.target.value)}
                                aria-invalid={!!errors.published_at} aria-describedby="pub-hint" className={INPUT} />
                            <p id="pub-hint" className="mt-1.5 text-[0.8125rem] text-m">
                                {data.status === 'scheduled' ? 'Berita muncul otomatis di situs pada waktu ini (WIB).' : 'Kosong = waktu saat disimpan.'}
                            </p>
                            <Err id="pub-err" msg={errors.published_at} />
                        </div>
                        <div>
                            <label htmlFor="featured" className={LABEL}>Kabar utama di beranda</label>
                            <Toggle id="featured" checked={data.is_featured} onChange={(v) => setData('is_featured', v)} on="Jadikan kabar utama" off="Bukan kabar utama" />
                        </div>
                    </Side>

                    <Side title="Kategori dan alamat">
                        <div>
                            <label htmlFor="category" className={LABEL}>Kategori</label>
                            <select id="category" value={data.category_id} onChange={(e) => setData('category_id', e.target.value)} className={INPUT}>
                                <option value="">(tanpa kategori)</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <Link href={route('admin.resource.index', 'kategori')} className="mt-1.5 inline-block text-[0.8125rem] font-semibold text-p underline underline-offset-4">Kelola kategori</Link>
                        </div>
                        <div>
                            <label htmlFor="slug" className={LABEL}>Alamat berita</label>
                            <div className="flex items-stretch overflow-hidden rounded-[10px] border border-ln bg-white focus-within:border-p focus-within:ring-[3px] focus-within:ring-p/15">
                                <span className="flex items-center bg-t px-2.5 text-xs text-m">/berita/</span>
                                <input id="slug" type="text" value={data.slug} onChange={(e) => setData('slug', e.target.value)} placeholder="otomatis dari judul"
                                    className="min-h-[44px] w-full min-w-0 border-0 bg-transparent px-2.5 text-sm focus:ring-0" />
                            </div>
                            <Err id="slug-err" msg={errors.slug} />
                        </div>
                    </Side>

                    <Side title="Gambar sampul">
                        <UploadInput id="image" kind="image" current={post.image} accept="image/png,image/jpeg,image/webp"
                            file={data.image_file} onFile={(f) => setData('image_file', f)} remove={data.image_remove} onRemove={(v) => setData('image_remove', v)} />
                        <Err id="image-err" msg={errors.image_file} />
                    </Side>

                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                        {editing ? (
                            <button type="button" onClick={() => deleteWithConfirm(route('admin.posts.destroy', post.id!), 'berita ini')}
                                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                                <Icon name="trash" size={18} />Hapus
                            </button>
                        ) : <span />}
                        <button type="submit" disabled={processing} className={BTN_PRIMARY}><Icon name="check" size={18} />{processing ? 'Menyimpan...' : save}</button>
                    </div>
                    {editing && <p className="text-[0.8125rem] text-m">Dibaca {post.views.toLocaleString('id-ID')} kali{post.source_url && <> · <a href={post.source_url} target="_blank" rel="noopener noreferrer" className="underline">sumber asli</a></>}</p>}
                </div>
            </form>
        </AdminLayout>
    );
}
