import { Link } from '@inertiajs/react';
import { useSite } from '@/lib/site';

export default function SiteLogo({ inverse = false }: { inverse?: boolean }) {
    const { site, text } = useSite();
    const logo = typeof site.logo === 'string' ? site.logo : '';

    return (
        <Link href="/" className="flex min-w-0 items-center gap-3">
            {logo && <img src={logo} alt="" width={48} height={48} className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />}
            <span className="min-w-0">
                <span className={`block truncate font-serif text-base font-extrabold leading-tight sm:text-xl ${inverse ? 'text-white' : 'text-d'}`}>
                    {text('site_name')}
                </span>
                <span className={`block text-xs ${inverse ? "text-tl" : "truncate text-m"}`}>{text('site_tagline')}</span>
            </span>
        </Link>
    );
}
