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
    menus: MenuTree | [];
    flash: {
        success?: string | null;
        error?: string | null;
    };
};
