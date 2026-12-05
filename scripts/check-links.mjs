#!/usr/bin/env node
/**
 * Checks that internal links answer without an error. Exits with code 1 when any of them fails.
 *
 *   node scripts/check-links.mjs <base-url>             links on the home page
 *   node scripts/check-links.mjs <base-url> --sitemap   every address in sitemap.xml, plus the links on the home page
 *   node scripts/check-links.mjs <base-url> --redirects vercel.json   every moved address must redirect (301) to a working page
 */
const [base, ...args] = process.argv.slice(2);
if (!base) {
    console.error('Pakai: node scripts/check-links.mjs <base-url> [--sitemap] [--redirects vercel.json]');
    process.exit(2);
}
const origin = new URL(base).origin;

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Internal addresses in a page: href/src attributes plus every root-relative string in Inertia's page data. */
function linksIn(html) {
    const found = new Set();
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) found.add(decode(url));
    const data = html.match(/data-page="([^"]*)"/);
    if (data) {
        const walk = (v) => {
            if (typeof v === 'string') { if (/^\/(?!\/)[^\s<>"]*$/.test(v)) found.add(v); }
            else if (v && typeof v === 'object') Object.values(v).forEach(walk);
        };
        walk(JSON.parse(decode(data[1])));
    }
    return [...found]
        .map((u) => { try { return new URL(u, origin); } catch { return null; } })
        .filter((u) => u && u.origin === origin && !u.pathname.startsWith('/admin') && !['/login', '/logout'].includes(u.pathname))
        .map((u) => u.pathname + u.search);
}

async function status(path, redirect = 'follow') {
    try {
        const r = await fetch(origin + path, { redirect });
        return { code: r.status, location: r.headers.get('location'), body: r.headers.get('content-type')?.includes('html') ? await r.text() : '' };
    } catch (e) {
        return { code: 0, location: null, body: String(e) };
    }
}

const failures = [];
const checked = new Map();
async function check(paths, from) {
    const queue = [...new Set(paths)].filter((p) => !checked.has(p));
    await Promise.all(Array.from({ length: 8 }, async () => {
        for (let p; (p = queue.shift()) !== undefined;) {
            const { code } = await status(p);
            checked.set(p, code);
            if (code === 0 || code >= 400) failures.push(`${code || 'GAGAL'}  ${p}  (dari ${from})`);
        }
    }));
}

const home = await status('/');
if (home.code !== 200) {
    console.error(`Beranda menjawab ${home.code}`);
    process.exit(1);
}
await check(linksIn(home.body), 'beranda');

if (args.includes('--sitemap')) {
    const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => { const x = new URL(decode(u)); return x.pathname + x.search; });
    if (!locs.length) failures.push('sitemap.xml kosong atau tidak ditemukan');
    await check(locs, 'sitemap.xml');
}

const ri = args.indexOf('--redirects');
if (ri !== -1) {
    const { readFileSync } = await import('node:fs');
    const cfg = JSON.parse(readFileSync(args[ri + 1] ?? 'vercel.json', 'utf8'));
    for (const r of cfg.redirects.filter((x) => !x.source.includes(':') && !x.source.includes('('))) {
        const first = await status(r.source, 'manual');
        const want = r.statusCode ?? (r.permanent ? 308 : 307);
        const to = first.location && new URL(first.location, origin).pathname;
        if (first.code !== want || to !== r.destination.split('?')[0]) failures.push(`${first.code} ${r.source} -> ${first.location} (harus ${want} ke ${r.destination})`);
        else checked.set(`${r.source} ⇒`, want);
        await check([r.destination], `redirect ${r.source}`);
    }
}

console.log(`${checked.size} alamat diperiksa.`);
if (failures.length) {
    console.error(`\n${failures.length} gagal:\n${failures.join('\n')}`);
    process.exit(1);
}
console.log('Semua tautan internal berfungsi.');
