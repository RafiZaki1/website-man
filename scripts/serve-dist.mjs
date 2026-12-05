#!/usr/bin/env node
/**
 * Serves the static export the way Vercel does, so routing can be tested before pushing:
 * redirects (with status codes), cleanUrls, rewrites with `has` query conditions, headers and 404.html.
 *
 *   node scripts/serve-dist.mjs [dist] [vercel.json] [port]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'dist');
const cfg = JSON.parse(fs.readFileSync(process.argv[3] ?? 'vercel.json', 'utf8'));
const port = Number(process.argv[4] ?? 4173);

const types = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
};

/** path-to-regexp subset used in vercel.json: `:name` segments and `(.*)` groups. */
function pattern(source) {
    const keys = [];
    const re = source
        .split('(.*)')
        .map((part) => part.replace(/[.+?^${}|[\]\\*()]/g, '\\$&').replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')))
        .join('(.*)');
    return { re: new RegExp(`^${re}$`), keys };
}
function match(source, p) {
    const { re, keys } = pattern(source);
    const m = p.match(re);
    return m ? Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) : null;
}
function has(conds = [], query) {
    const caps = {};
    for (const c of conds) {
        const v = query.get(c.key);
        if (v === null) return null;
        if (c.value) {
            const m = v.match(new RegExp(`^${c.value}$`));
            if (!m) return null;
            Object.assign(caps, m.groups);
        }
    }
    return caps;
}
/** With cleanUrls a page is only reachable under its extensionless name, as on Vercel. */
function file(p) {
    if (cfg.cleanUrls && p.endsWith('.html')) return null;
    const candidates = cfg.cleanUrls ? [p, `${p}.html`, path.join(p, 'index.html')] : [p, path.join(p, 'index.html')];
    for (const c of candidates) {
        const f = path.join(root, decodeURIComponent(c));
        if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) return f;
    }
    return null;
}
function headersFor(p) {
    const out = {};
    for (const h of cfg.headers ?? []) if (match(h.source, p)) for (const { key, value } of h.headers) out[key] = value;
    return out;
}

http.createServer((req, res) => {
    const url = new URL(req.url, 'http://local');
    const p = url.pathname;
    const extra = headersFor(p);

    if (cfg.cleanUrls && p.endsWith('.html')) {
        res.writeHead(308, { location: p.replace(/(\/index)?\.html$/, '') || '/' });
        return res.end();
    }
    for (const r of cfg.redirects ?? []) {
        const params = match(r.source, p);
        if (!params || !has(r.has, url.searchParams)) continue;
        const dest = new URL(r.destination.replace(/:(\w+)/g, (_, k) => params[k] ?? ''), 'http://local');
        for (const [k, v] of url.searchParams) if (!dest.searchParams.has(k)) dest.searchParams.set(k, v);
        res.writeHead(r.statusCode ?? (r.permanent ? 308 : 307), { location: dest.pathname + dest.search, ...extra });
        return res.end();
    }

    let f = p === '/' ? file('/index') ?? file('/index.html') : file(p);
    if (!f) {
        for (const r of cfg.rewrites ?? []) {
            const params = match(r.source, p);
            const caps = params && has(r.has, url.searchParams);
            if (!caps) continue;
            f = file(r.destination.replace(/:(\w+)/g, (_, k) => caps[k] ?? params[k]));
            break;
        }
    }
    if (!f) {
        res.writeHead(404, { 'content-type': types['.html'], ...extra });
        return res.end(fs.readFileSync(path.join(root, '404.html')));
    }
    res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream', ...extra });
    fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`dist dilayani di http://localhost:${port}`));
