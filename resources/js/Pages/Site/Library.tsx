import { Library as Catalog } from '@/Components/Home/Community';
import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';

type Cat = { name: string; slug: string; code: string | null; description: string | null; url: string | null };
interface Props { about: { title: string; summary: string | null; body: string | null } | null; categories: Cat[]; config: Record<string, string> }

export default function Library({ about, categories, config }: Props) {
    return (
        <PublicLayout title="Perpustakaan" description="Perpustakaan MAN 2 Mojokerto: koleksi menurut kategori dan kode klasifikasi, serta tautan ke koleksi digital yang bisa dibaca siswa dan guru.">
            <PageHeader title="Perpustakaan MAN 2 Mojokerto" kicker="Perpustakaan" summary="Koleksi bacaan digital yang bisa dibuka siswa dan guru dari mana saja." crumbs={[{ label: 'Perpustakaan' }]} />
            <Catalog s={{ key: 'library', title: 'Taman Baca Digital', subtitle: 'Kategori disusun menurut klasifikasi Dewey (DDC).', config: { ...config, about_label: undefined, about_url: undefined }, data: { items: categories } }} />
            <div className="container-site py-12 sm:py-16">
                <h2 className="h-section">{about?.title ?? 'Tentang perpustakaan'}</h2>
                {about?.body ? <div className="prose-article mt-6" dangerouslySetInnerHTML={{ __html: about.body }} /> : <p className="mt-4 text-m">[Profil perpustakaan belum tersedia]</p>}
            </div>
        </PublicLayout>
    );
}
