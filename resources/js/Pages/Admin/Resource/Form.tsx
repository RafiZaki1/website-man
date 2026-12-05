import Icon from '@/Components/Icon';
import RichText from '@/Components/Admin/RichText';
import { BTN_GHOST, BTN_PRIMARY, INPUT, LABEL, Panel, Toggle, UploadInput, deleteWithConfirm } from '@/Components/Admin/ui';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Field {
    name: string;
    type: 'text' | 'textarea' | 'html' | 'number' | 'date' | 'datetime' | 'select' | 'boolean' | 'image' | 'file' | 'url' | 'slug';
    label: string;
    hint: string | null;
    required: boolean;
    span: boolean;
    options: { value: string; label: string }[] | null;
    on: string | null;
    off: string | null;
    prefix: string | null;
    accept: string | null;
}
interface Def { key: string; label: string; singular: string; fields: Field[] }
type Upload = { path: string | null; url: string | null };
type Value = string | boolean | File | null;

export default function ResourceForm({ def, item, values }: { def: Def; item: { id: number; view: string | null } | null; values: Record<string, unknown> }) {
    const initial: Record<string, Value> = {};
    for (const f of def.fields) {
        if (f.type === 'image' || f.type === 'file') {
            initial[`${f.name}_file`] = null;
            initial[`${f.name}_remove`] = false;
        } else {
            initial[f.name] = values[f.name] as Value;
        }
    }
    const form = useForm<Record<string, Value>>(initial);
    const { data, setData, errors, processing } = form;
    const editing = !!item;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (editing) {
            form.transform((d) => ({ ...d, _method: 'put' }));
            form.post(route('admin.resource.update', [def.key, item!.id]), { forceFormData: true, preserveScroll: true });
        } else {
            form.post(route('admin.resource.store', def.key), { forceFormData: true, preserveScroll: true });
        }
    };

    const control = (f: Field) => {
        const id = `f-${f.name}`;
        const err = errors[f.name as keyof typeof errors] || errors[`${f.name}_file` as keyof typeof errors];
        const common = { id, 'aria-invalid': err ? true : undefined, 'aria-describedby': [f.hint && `${id}-hint`, err && `${id}-err`].filter(Boolean).join(' ') || undefined };
        const str = (data[f.name] as string) ?? '';

        switch (f.type) {
            case 'textarea':
                return <textarea {...common} rows={4} value={str} onChange={(e) => setData(f.name, e.target.value)} className={`${INPUT} min-h-[100px] leading-relaxed`} />;
            case 'html':
                return <RichText id={id} value={str} onChange={(v) => setData(f.name, v)} invalid={!!err} />;
            case 'select':
                return (
                    <select {...common} value={str} onChange={(e) => setData(f.name, e.target.value)} className={INPUT}>
                        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                );
            case 'boolean':
                return <Toggle id={id} checked={!!data[f.name]} onChange={(v) => setData(f.name, v)} on={f.on ?? 'Ya'} off={f.off ?? 'Tidak'} />;
            case 'image':
            case 'file': {
                const cur = values[f.name] as Upload;
                return (
                    <UploadInput id={id} kind={f.type} current={cur?.url ?? null} accept={f.accept}
                        file={(data[`${f.name}_file`] as File | null) ?? null} onFile={(file) => setData(`${f.name}_file`, file)}
                        remove={!!data[`${f.name}_remove`]} onRemove={(v) => setData(`${f.name}_remove`, v)} />
                );
            }
            case 'slug':
                return (
                    <div className="flex items-stretch overflow-hidden rounded-[10px] border border-ln bg-white focus-within:border-p focus-within:ring-[3px] focus-within:ring-p/15">
                        {f.prefix && <span className="flex items-center bg-t px-3 text-sm text-m">{f.prefix}</span>}
                        <input {...common} type="text" value={str} onChange={(e) => setData(f.name, e.target.value)} placeholder="otomatis dari judul"
                            className="min-h-[44px] w-full min-w-0 border-0 bg-transparent px-3 text-[0.9375rem] focus:ring-0" />
                    </div>
                );
            default:
                return (
                    <input {...common} type={f.type === 'url' ? 'text' : f.type === 'datetime' ? 'datetime-local' : f.type} inputMode={f.type === 'url' ? 'url' : undefined}
                        value={str} onChange={(e) => setData(f.name, e.target.value)} className={INPUT} />
                );
        }
    };

    return (
        <AdminLayout title={editing ? `Ubah ${def.singular}` : `Tambah ${def.singular}`}
            actions={item?.view && <a href={item.view} target="_blank" rel="noopener noreferrer" className={BTN_GHOST}><Icon name="eye" size={18} />Lihat di situs</a>}>
            <Link href={route('admin.resource.index', def.key)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-m hover:text-p">
                <Icon name="arrowLeft" size={16} />Kembali ke {def.label}
            </Link>
            <form onSubmit={submit} noValidate>
                <Panel className="max-w-[980px]">
                    <div className="grid gap-x-[18px] gap-y-[18px] p-6 sm:grid-cols-2 sm:p-7">
                        {def.fields.map((f) => {
                            const id = `f-${f.name}`;
                            const err = (errors[f.name as keyof typeof errors] || errors[`${f.name}_file` as keyof typeof errors]) as string | undefined;
                            const isGroup = f.type === 'boolean' || f.type === 'image' || f.type === 'file';
                            return (
                                <div key={f.name} className={f.span || f.type === 'image' || f.type === 'file' ? 'sm:col-span-2' : undefined}>
                                    <label htmlFor={id} className={LABEL}>
                                        {f.label}
                                        {f.required && !isGroup && <span className="text-red-700" aria-hidden="true"> *</span>}
                                    </label>
                                    {control(f)}
                                    {f.hint && <p id={`${id}-hint`} className="mt-1.5 text-[0.8125rem] text-m">{f.hint}</p>}
                                    {err && <p id={`${id}-err`} className="mt-1.5 text-[0.8125rem] font-semibold text-red-700">{err}</p>}
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-b-2xl border-t border-ln bg-g/60 px-6 py-[18px]">
                        <div>
                            {editing && (
                                <button type="button" onClick={() => deleteWithConfirm(route('admin.resource.destroy', [def.key, item!.id]), def.singular)}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                                    <Icon name="trash" size={18} />Hapus
                                </button>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            <Link href={route('admin.resource.index', def.key)} className={BTN_GHOST}>Batal</Link>
                            <button type="submit" disabled={processing} className={BTN_PRIMARY}>
                                <Icon name="check" size={18} />{processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </Panel>
            </form>
        </AdminLayout>
    );
}
