import '../css/app.css';
import './bootstrap';

import { IS_STATIC } from '@/lib/static';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot, hydrateRoot } from 'react-dom/client';

// The static export has no server to answer Inertia's JSON requests, so every link is a normal page load.
if (IS_STATIC) {
    router.on('before', (event) => {
        const visit = event.detail.visit;
        if (visit.method !== 'get') return;
        window.location.assign(visit.url.href);
        return false;
    });

    // A static file was rendered for one address (404.html for a made-up one, a list page for /berita?…),
    // but Inertia would write that address into the bar. Keep the address the visitor actually asked for.
    const root = document.getElementById('app');
    if (root?.dataset.page) {
        const page = JSON.parse(root.dataset.page);
        page.url = window.location.pathname + window.location.search + window.location.hash;
        root.dataset.page = JSON.stringify(page);
    }
}

createInertiaApp({
    // Layouts build the full title (with the suffix from settings).
    title: (title) => title,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx')),
    setup({ el, App, props }) {
        // Pages rendered ahead of time (SSR or the static export) are hydrated instead of drawn again.
        if (el.hasChildNodes()) hydrateRoot(el, <App {...props} />);
        else createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: 'var(--a)',
    },
});
