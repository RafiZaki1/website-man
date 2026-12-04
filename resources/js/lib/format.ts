const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
const shortFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });
const dayFmt = new Intl.DateTimeFormat('id-ID', { day: '2-digit', timeZone: 'Asia/Jakarta' });
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'Asia/Jakarta' });
const yearFmt = new Intl.DateTimeFormat('id-ID', { year: 'numeric', timeZone: 'Asia/Jakarta' });

export const formatDate = (iso?: string | null) => (iso ? dateFmt.format(new Date(iso)) : '');
export const formatShort = (iso?: string | null) => (iso ? shortFmt.format(new Date(iso)) : '');
export const dateParts = (iso: string) => {
    const d = new Date(iso);
    return { day: dayFmt.format(d), month: monthFmt.format(d).replace('.', ''), year: yearFmt.format(d) };
};

export const LEVEL_LABEL: Record<string, string> = {
    kabupaten: 'Kabupaten',
    kota: 'Kota',
    provinsi: 'Provinsi',
    nasional: 'Nasional',
    internasional: 'Internasional',
};
