import PublicLayout from '@/Layouts/PublicLayout';
import { useSite } from '@/lib/site';

/** Stage 1 placeholder; replaced by home_sections in stage 3. All text comes from settings. */
export default function Home() {
    const { text } = useSite();

    return (
        <PublicLayout>
            <section className="bg-t">
                <div className="container-site py-16 sm:py-24">
                    <p className="text-sm font-semibold uppercase tracking-wider text-p">{text('site_full_name')}</p>
                    <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">{text('home_intro_title')}</h1>
                    <p className="mt-5 max-w-2xl text-lg text-m">{text('home_intro_text')}</p>
                </div>
            </section>
        </PublicLayout>
    );
}
