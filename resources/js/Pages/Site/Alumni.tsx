import PageHeader from '@/Components/Site/PageHeader';
import { StoryTile } from '@/Components/Site/StoryCard';
import PublicLayout from '@/Layouts/PublicLayout';
import type { PostCard } from '@/types';

type A = { name: string; graduation_year: number | null; current: string | null; quote: string | null; photo: string | null };

export default function Alumni({ alumni, stories }: { alumni: A[]; stories: PostCard[] }) {
    return (
        <PublicLayout title="Alumni" description="Cerita lulusan MAN 2 Mojokerto setelah meninggalkan madrasah, serta kabar terbaru tentang alumni dari liputan Humas madrasah.">
            <PageHeader title="Jejak Alumni" kicker="Alumni" summary="Cerita lulusan MAN 2 Mojokerto setelah meninggalkan madrasah." crumbs={[{ label: 'Alumni' }]} />
            <div className="container-site space-y-16 py-12 sm:py-16">
                {alumni.length > 0 ? (
                    <ul className="grid gap-8 lg:grid-cols-3">
                        {alumni.map((a) => (
                            <li key={a.name} className="border-t-2 border-tl pt-5">
                                {a.quote && <p className="text-base leading-relaxed text-d">{a.quote}</p>}
                                <p className="mt-4 font-semibold">{a.name}</p>
                                <p className="text-sm text-m">{[a.graduation_year && `Lulus ${a.graduation_year}`, a.current].filter(Boolean).join(', ')}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="max-w-xl border-l-2 border-a pl-4 text-m">Profil alumni sedang dikumpulkan. Alumni yang ingin berbagi cerita bisa menghubungi Humas madrasah.</p>
                )}
                {stories.length > 0 && (
                    <section aria-labelledby="stories-t">
                        <h2 id="stories-t" className="h-section">Kabar tentang alumni</h2>
                        <div className="rail mt-8 sm:grid sm:grid-cols-3 sm:gap-6">{stories.map((p) => <StoryTile key={p.id} post={p} />)}</div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
