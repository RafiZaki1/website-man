import PageHeader from '@/Components/Site/PageHeader';
import PublicLayout from '@/Layouts/PublicLayout';

interface Props { page: { title: string; slug: string; summary: string | null; body: string | null; meta_description: string | null; image: string | null } }

export default function SitePage({ page }: Props) {
    return (
        <PublicLayout title={page.title} description={page.meta_description ?? page.summary ?? undefined}>
            <PageHeader title={page.title} summary={page.summary} crumbs={[{ label: page.title }]} />
            <div className="container-site py-12 sm:py-16">
                {page.image && <img src={page.image} alt="" width={1200} height={675} className="mb-10 w-full max-w-4xl rounded-2xl" />}
                {page.body ? <div className="prose-article" dangerouslySetInnerHTML={{ __html: page.body }} /> : <p className="text-m">[Isi halaman belum tersedia]</p>}
            </div>
        </PublicLayout>
    );
}
