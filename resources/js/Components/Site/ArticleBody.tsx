import { useMemo } from 'react';

export interface Heading { id: string; text: string; level: 2 | 3 }

const strip = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&#0?39;|&rsquo;/g, "'").replace(/&amp;/g, '&').trim();
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'bagian';

/**
 * Prepares stored article HTML (already purified on the server) for reading:
 * - the humas slogan line that opens many posts ("Hadir sebagai inspirasi") becomes a small kicker,
 * - the first real paragraph becomes the lead, set larger,
 * - a paragraph made only of hashtags becomes a row of tags,
 * - headings get ids so a contents list can link to them.
 * Only classes and ids are added; no markup from outside the stored body is introduced.
 */
export function prepare(html: string): { html: string; headings: Heading[]; words: number } {
    let out = html;
    let leadDone = false;
    let index = 0;

    out = out.replace(/<p>([\s\S]*?)<\/p>/g, (whole, inner: string) => {
        const text = strip(inner);
        const i = index++;
        if (i < 2 && /^\s*<strong>[^<]{1,40}<\/strong>\s*$/.test(inner)) return `<p class="slogan">${inner}</p>`;
        if (/^(#[\p{L}\p{N}_]+\s*)+$/u.test(text)) {
            return `<p class="tags">${text.split(/\s+/).map((t) => `<span>${t}</span>`).join(' ')}</p>`;
        }
        // A very long opening paragraph set large reads as a wall, so only a short one becomes the lead.
        if (!leadDone && text.length > 80) {
            leadDone = true;
            if (text.length > 450) return whole;
            return `<p class="lead">${inner}</p>`;
        }
        return whole;
    });

    const headings: Heading[] = [];
    const used = new Set<string>();
    out = out.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_w, lvl: string, inner: string) => {
        const text = strip(inner);
        let id = slug(text);
        while (used.has(id)) id += '-2';
        used.add(id);
        headings.push({ id, text, level: Number(lvl) as 2 | 3 });
        return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
    });

    const words = strip(html).split(/\s+/).filter(Boolean).length;
    return { html: out, headings, words };
}

export function useArticle(html: string | null) {
    return useMemo(() => (html ? prepare(html) : { html: '', headings: [] as Heading[], words: 0 }), [html]);
}

export default function ArticleBody({ html, className = '' }: { html: string; className?: string }) {
    return <div className={`prose-article prose-reading ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
