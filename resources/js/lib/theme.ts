/**
 * Mirror of App\Support\Theme so the admin colour picker can preview
 * the derived palette before saving.
 */
export type Palette = Record<'p' | 'a' | 'd' | 't' | 'tl' | 'ln' | 'm' | 'g' | 'w', string>;

export function normalize(hex: string): string | null {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return null;
    let h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return '#' + h.toLowerCase();
}

function rgb(hex: string): [number, number, number] {
    const h = (normalize(hex) ?? '#000000').slice(1);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

export function mix(base: string, other: string, weight: number): string {
    const a = rgb(base);
    const b = rgb(other);
    return (
        '#' +
        a
            .map((v, i) => Math.round(v * (1 - weight) + b[i] * weight))
            .map((v) => v.toString(16).padStart(2, '0'))
            .join('')
    );
}

export function palette(primary: string, accent: string): Palette {
    const p = normalize(primary) ?? '#0b5d4b';
    const a = normalize(accent) ?? '#e3b94f';
    return {
        p,
        a,
        d: mix(p, '#000000', 0.5),
        t: mix(p, '#efe7d4', 0.975),
        tl: mix(p, '#e5dbc3', 0.96),
        ln: mix(p, '#ded3bb', 0.97),
        m: mix(p, '#5b4b33', 0.6),
        g: mix(p, '#f8f4e9', 0.985),
        w: mix(p, '#fffdf7', 0.995),
    };
}

function luminance(hex: string): number {
    const [r, g, b] = rgb(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(fg: string, bg: string): number {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}
