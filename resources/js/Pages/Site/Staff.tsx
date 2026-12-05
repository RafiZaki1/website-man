import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';
import { router } from '@inertiajs/react';

type S = { name: string; position: string | null; subject: string | null; type: string; photo: string | null };
const initials = (n: string) => n.replace(/^(Drs?|Hj?|Ir|Dr)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const GROUPS: [string, string][] = [['pimpinan', 'Pimpinan'], ['guru', 'Guru'], ['tendik', 'Tenaga kependidikan']];

export default function Staff({ staff, subjects, filter }: { staff: S[]; subjects: string[]; filter: string | null }) {
    return (
        <PublicLayout title="Guru dan Tenaga Kependidikan">
            <PageHeader title="Guru dan Tenaga Kependidikan" kicker="Pendidik" summary="Direktori pendidik dan tenaga kependidikan MAN 2 Mojokerto." crumbs={[{ label: 'Guru' }]} />
            <div className="container-site py-12 sm:py-16">
                {subjects.length > 0 && (
                    <div className="mb-10 max-w-xs">
                        <label htmlFor="mapel" className="label">Mata pelajaran</label>
                        <select id="mapel" value={filter ?? ''} onChange={(e) => router.get('/guru', e.target.value ? { mapel: e.target.value } : {}, { preserveScroll: true })} className="field mt-2 min-h-11">
                            <option value="">Semua mata pelajaran</option>
                            {subjects.map((s) => <option key={s}>{s}</option>)}
                        </select>
                    </div>
                )}
                {GROUPS.map(([type, label]) => {
                    const list = staff.filter((s) => s.type === type);
                    return list.length ? (
                        <section key={type} aria-labelledby={`g-${type}`} className="mb-14">
                            <h2 id={`g-${type}`} className="border-b-2 border-tl pb-3 font-serif text-2xl font-semibold">{label}</h2>
                            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {list.map((p) => (
                                    <li key={p.name} className="flex items-center gap-4">
                                        {p.photo ? <img src={p.photo} alt="" width={72} height={72} loading="lazy" className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full object-cover" />
                                            : <span aria-hidden="true" className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full bg-t font-serif text-xl font-semibold text-p">{initials(p.name)}</span>}
                                        <span><span className="block font-semibold">{p.name}</span><span className="block text-sm text-m">{[p.position, p.subject].filter(Boolean).join(', ')}</span></span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null;
                })}
                {staff.length < 2 && (
                    <p className="max-w-xl border-l-2 border-a pl-4 text-m">Direktori guru dan tenaga kependidikan sedang dilengkapi oleh madrasah. Data akan tampil di sini setelah diisi lewat panel admin.</p>
                )}
            </div>
        </PublicLayout>
    );
}
