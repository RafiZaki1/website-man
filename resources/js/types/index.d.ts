export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string | null;
    roles: string[];
    permissions: string[];
}

export interface MenuItem {
    id: number;
    label: string;
    href: string | null;
    new_tab: boolean;
    children: MenuItem[];
}

export type MenuTree = Record<'header' | 'topbar' | 'footer', MenuItem[]>;

/** Public settings keyed by setting key; values are strings, booleans or null. */
export type SiteSettings = Record<string, string | boolean | null | undefined>;

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User | null;
    };
    site: SiteSettings;
    /** Public address (no trailing slash), this page's canonical path (null: none) and whether indexing is allowed. */
    seo: { url: string; path: string | null; indexable: boolean };
    menus: MenuTree | [];
    adminNav: AdminNavGroup[];
    flash: {
        success?: string | null;
        error?: string | null;
    };
};

export interface PostCard {
    id: number;
    title: string;
    slug: string;
    url: string;
    excerpt: string | null;
    image: string | null;
    image_width: number | null;
    image_height: number | null;
    category: { name: string; slug: string } | null;
    published_at: string | null;
    reading_minutes: number;
}

export interface AdminNavItem {
    label: string;
    icon: string;
    href: string;
    /** Path prefix that marks the item active. */
    match?: string;
    exact?: boolean;
    external?: boolean;
}

export interface AdminNavGroup {
    group: string;
    items: AdminNavItem[];
}

export interface Paginated<T> {
    data: T[];
    from?: number | null;
    to?: number | null;
    current_page: number;
    last_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface HomeSectionData<D = Record<string, unknown>, C = Record<string, unknown>> {
    key: string;
    title: string | null;
    subtitle: string | null;
    config: C;
    data: D;
}
