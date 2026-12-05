import { Link } from '@inertiajs/react';
import { useSite } from '@/lib/site';

/**
 * Site lockup after the madrasah's official letterhead: the emblem, the parent office
 * (Kemenag Kab. Mojokerto) set small above the name, then the tagline.
 */
export default function SiteLogo({ inverse = false }: { inverse?: boolean }) {
    const { site, text } = useSite();
    const logo = typeof site.logo === 'string' ? site.logo : '';
    const parent = text('site_parent');

    return (
        <Link href="/" className="flex min-w-0 items-center gap-3">
            {logo && <img src={logo} alt="" width={52} height={52} className="h-11 w-11 shrink-0 object-contain sm:h-[3.25rem] sm:w-[3.25rem]" />}
            <span className="min-w-0">
                {parent && (
                    <span className={`block truncate text-[0.625rem] font-bold uppercase leading-tight tracking-[0.14em] sm:text-[0.6875rem] ${inverse ? 'text-a' : 'text-p'}`}>
                        {parent}
                    </span>
                )}
                <span className={`block truncate text-base font-extrabold uppercase leading-tight tracking-[0.01em] sm:text-xl ${inverse ? 'text-white' : 'text-d'}`}>
                    {text('site_name')}
                </span>
                <span className={`block text-[0.6875rem] leading-snug sm:text-xs ${inverse ? 'text-tl' : 'truncate text-m'}`}>{text('site_tagline')}</span>
            </span>
        </Link>
    );
}
