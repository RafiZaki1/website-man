import InputError from '@/Components/InputError';
import AdminLayout from '@/Layouts/AdminLayout';
import { contrast, normalize, palette as derive, type Palette } from '@/lib/theme';
import { useForm } from '@inertiajs/react';
import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';

interface SettingItem {
    key: string;
    label: string;
    help: string | null;
    type: string;
    value: string | null;
    url: string | null;
}

interface Group {
    key: string;
    label: string;
    items: SettingItem[];
}

interface FormShape {
    settings: Record<string, string>;
    files: Record<string, File | null>;
    remove: Record<string, boolean>;
}

const INPUT_TYPE: Record<string, string> = { url: 'url', email: 'email', tel: 'tel' };

export default function SettingsIndex({ groups }: { groups: Group[] }) {
    const [tab, setTab] = useState(groups[0]?.key ?? '');

    const initial = useMemo(() => {
        const settings: Record<string, string> = {};
        groups.forEach((g) => g.items.forEach((i) => i.type !== 'image' && (settings[i.key] = i.value ?? '')));
        return settings;
    }, [groups]);

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm<FormShape>({
        settings: initial,
        files: {},
        remove: {},
    });

    const err = errors as Record<string, string | undefined>;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(route('admin.settings.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setData((d) => ({ ...d, files: {}, remove: {} })),
        });
    };

    const set = (key: string, value: string) => setData('settings', { ...data.settings, [key]: value });

    const groupHasError = (g: Group) =>
        g.items.some((i) => err[`settings.${i.key}`] || err[`files.${i.key}`]);

    const current = groups.find((g) => g.key === tab);

    return (
        <AdminLayout title="Pengaturan">
            <form onSubmit={submit} className="space-y-4">
                <div role="tablist" aria-label="Kelompok pengaturan" className="flex flex-wrap gap-2">
                    {groups.map((g) => (
                        <button
                            key={g.key}
                            type="button"
                            role="tab"
                            id={`tab-${g.key}`}
                            aria-selected={tab === g.key}
                            aria-controls={`panel-${g.key}`}
                            onClick={() => setTab(g.key)}
                            className={`btn ${tab === g.key ? 'bg-p text-white' : 'border border-ln bg-white text-d hover:bg-t'}`}
                        >
                            {g.label}
                            {groupHasError(g) && <span className="ml-1 rounded bg-red-700 px-1.5 text-xs text-white">!</span>}
                        </button>
                    ))}
                </div>

                {current && (
                    <section id={`panel-${current.key}`} role="tabpanel" aria-labelledby={`tab-${current.key}`} className="card space-y-6 p-4 sm:p-6">
                        {current.key === 'tema' && (
                            <ThemePreview primary={data.settings.theme_primary ?? ''} accent={data.settings.theme_accent ?? ''} />
                        )}

                        {current.items.map((item) => {
                            const id = `s-${item.key}`;
                            const error = err[`settings.${item.key}`] || err[`files.${item.key}`];
                            const describedBy = [item.help ? `${id}-help` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;

                            return (
                                <div key={item.key} className="grid gap-2 sm:grid-cols-[14rem_1fr] sm:gap-6">
                                    <label htmlFor={id} className="label pt-2">
                                        {item.label}
                                    </label>
                                    <div className="space-y-1.5">
                                        {item.type === 'textarea' ? (
                                            <textarea id={id} rows={3} className="field" value={data.settings[item.key] ?? ''} onChange={(e) => set(item.key, e.target.value)} aria-describedby={describedBy} />
                                        ) : item.type === 'color' ? (
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="color"
                                                    aria-label={`${item.label} (pemilih warna)`}
                                                    value={normalize(data.settings[item.key] ?? '') ?? '#000000'}
                                                    onChange={(e) => set(item.key, e.target.value)}
                                                    className="h-11 w-14 cursor-pointer rounded-md border border-ln bg-white p-1"
                                                />
                                                <input id={id} type="text" className="field max-w-36 font-mono" value={data.settings[item.key] ?? ''} onChange={(e) => set(item.key, e.target.value)} aria-describedby={describedBy} />
                                            </div>
                                        ) : item.type === 'image' ? (
                                            <ImageField item={item} id={id} describedBy={describedBy} file={data.files[item.key] ?? null} removed={!!data.remove[item.key]}
                                                onFile={(f) => setData('files', { ...data.files, [item.key]: f })}
                                                onRemove={(r) => setData('remove', { ...data.remove, [item.key]: r })}
                                            />
                                        ) : (
                                            <input id={id} type={INPUT_TYPE[item.type] ?? 'text'} className="field" value={data.settings[item.key] ?? ''} onChange={(e) => set(item.key, e.target.value)} aria-describedby={describedBy} />
                                        )}
                                        {item.help && (
                                            <p id={`${id}-help`} className="text-sm text-m">
                                                {item.help}
                                            </p>
                                        )}
                                        <InputError id={`${id}-err`} message={error} />
                                    </div>
                                </div>
                            );
                        })}
                    </section>
                )}

                <div className="sticky bottom-0 flex items-center gap-3 border-t border-ln bg-g py-3">
                    <button type="submit" className="btn-primary" disabled={processing}>
                        {processing ? 'Menyimpan' : 'Simpan pengaturan'}
                    </button>
                    {recentlySuccessful && <p role="status" className="text-sm text-m">Tersimpan.</p>}
                </div>
            </form>
        </AdminLayout>
    );
}

function ImageField(props: {
    item: SettingItem;
    id: string;
    describedBy?: string;
    file: File | null;
    removed: boolean;
    onFile: (f: File | null) => void;
    onRemove: (r: boolean) => void;
}) {
    const { item, id, describedBy, file, removed, onFile, onRemove } = props;
    const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
    const shown = preview ?? (removed ? null : item.url);

    return (
        <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-md border border-ln bg-t">
                {shown ? <img src={shown} alt="" className="max-h-full max-w-full object-contain" /> : <span className="text-xs text-m">Kosong</span>}
            </div>
            <div className="space-y-2">
                <input id={id} type="file" accept=".png,.jpg,.jpeg,.webp,.svg,.ico" aria-describedby={describedBy}
                    onChange={(e) => { onFile(e.target.files?.[0] ?? null); onRemove(false); }}
                    className="block text-sm text-d file:mr-3 file:min-h-11 file:rounded-md file:border-0 file:bg-t file:px-4 file:font-semibold file:text-d hover:file:bg-tl"
                />
                {item.url && !file && (
                    <label className="flex items-center gap-2 text-sm text-d">
                        <input type="checkbox" checked={removed} onChange={(e) => onRemove(e.target.checked)} className="rounded border-ln text-p focus:ring-p" />
                        Hapus gambar saat ini
                    </label>
                )}
            </div>
        </div>
    );
}

const CHECKS: { fg: keyof Palette | 'white'; bg: keyof Palette | 'white'; label: string }[] = [
    { fg: 'white', bg: 'p', label: 'Teks putih di bar menu (primary)' },
    { fg: 'd', bg: 'a', label: 'Teks gelap di tombol aksen' },
    { fg: 'm', bg: 'white', label: 'Teks sekunder di latar putih' },
    { fg: 'd', bg: 'g', label: 'Teks utama di latar halaman' },
    { fg: 'tl', bg: 'd', label: 'Teks footer di latar gelap' },
    { fg: 'p', bg: 't', label: 'Tautan primary di latar tint' },
];

function ThemePreview({ primary, accent }: { primary: string; accent: string }) {
    const valid = normalize(primary) && normalize(accent);
    const pal = derive(primary, accent);
    const color = (k: keyof Palette | 'white') => (k === 'white' ? '#ffffff' : pal[k]);
    const vars = Object.fromEntries(Object.entries(pal).map(([k, v]) => [`--${k}`, v])) as CSSProperties;

    return (
        <div className="space-y-4">
            {!valid && <p className="text-sm font-medium text-red-700">Masukkan warna heksadesimal yang valid, mis. #0B5D4B.</p>}

            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8" aria-label="Palet turunan">
                {(Object.keys(pal) as (keyof Palette)[]).map((k) => (
                    <li key={k} className="text-center">
                        <span className="block h-12 rounded-md border border-ln" style={{ background: pal[k] }} />
                        <span className="mt-1 block font-mono text-xs text-d">--{k}</span>
                        <span className="block font-mono text-xs text-m">{pal[k]}</span>
                    </li>
                ))}
            </ul>

            <div style={vars} className="overflow-hidden rounded-lg border border-ln" aria-label="Pratinjau tema">
                <div className="bg-d px-4 py-2 text-xs text-white">Topbar</div>
                <div className="bg-p px-4 py-3 text-sm font-semibold text-white">Beranda · Berita · Pelayanan</div>
                <div className="space-y-3 bg-g p-4">
                    <p className="font-serif text-xl font-semibold text-d">Judul section</p>
                    <p className="text-sm text-m">Teks sekunder pada latar halaman.</p>
                    <div className="flex flex-wrap gap-2">
                        <span className="btn bg-p text-white">Tombol utama</span>
                        <span className="btn bg-a text-d">Tombol aksen</span>
                        <span className="btn border border-ln bg-t text-p">Tint</span>
                    </div>
                </div>
            </div>

            <table className="w-full text-left text-sm">
                <caption className="mb-2 text-left font-semibold text-d">Kontras (minimal 4.5:1)</caption>
                <tbody>
                    {CHECKS.map((c) => {
                        const ratio = contrast(color(c.fg), color(c.bg));
                        const ok = ratio >= 4.5;
                        return (
                            <tr key={c.label} className="border-t border-ln">
                                <td className="py-2 pr-3">
                                    <span className="inline-block rounded px-2 py-0.5 font-semibold" style={{ color: color(c.fg), background: color(c.bg) }}>
                                        Aa
                                    </span>
                                </td>
                                <td className="py-2 pr-3 text-d">{c.label}</td>
                                <td className="py-2 font-mono text-d">{ratio.toFixed(2)}:1</td>
                                <td className={`py-2 font-semibold ${ok ? 'text-p' : 'text-red-700'}`}>{ok ? 'Lolos' : 'Kurang'}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
