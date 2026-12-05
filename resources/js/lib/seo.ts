import type { SiteSettings } from '@/types';

/** Plain text of at most `max` characters, cut after a whole word, for meta descriptions. */
export function describe(text?: string | null, max = 160): string {
    const plain = (text ?? '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
    if (plain.length <= max) return plain;
    const cut = plain.slice(0, max - 1);
    const space = cut.lastIndexOf(' ');
    return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}

/** Makes a root-relative address absolute on the public site URL. */
export function absolute(base: string, url?: string | null): string | null {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

type Json = Record<string, unknown>;

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined);

/** The madrasah as a schema.org EducationalOrganization, from the settings only. */
export function organizationLd(site: SiteSettings, base: string): Json {
    const address = str(site.address);
    // "Jl. R.A. Basuni No. 306 Sooko, Mojokerto, Jawa Timur 61361"
    const postal = address?.match(/\b(\d{5})\b/)?.[1];
    return {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: str(site.site_full_name) ?? str(site.site_name),
        alternateName: str(site.site_name),
        url: base,
        logo: absolute(base, str(site.logo)),
        telephone: str(site.phone),
        email: str(site.email),
        parentOrganization: str(site.site_parent) ? { '@type': 'GovernmentOrganization', name: site.site_parent } : undefined,
        address: address ? {
            '@type': 'PostalAddress',
            streetAddress: address.split(',')[0],
            addressLocality: 'Mojokerto',
            addressRegion: 'Jawa Timur',
            postalCode: postal,
            addressCountry: 'ID',
        } : undefined,
        sameAs: ['social_instagram', 'social_facebook', 'social_youtube', 'social_x', 'social_tiktok'].map((k) => str(site[k])).filter(Boolean),
    };
}

export function breadcrumbLd(base: string, items: { name: string; path?: string }[]): Json {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.path ? absolute(base, it.path) : undefined })),
    };
}
