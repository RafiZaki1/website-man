import '../css/app.css';
import './bootstrap';

import { IS_STATIC } from '@/lib/static';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

// The static export has no server to answer Inertia's JSON requests, so every link is a normal page load.
if (IS_STATIC) {
    router.on('before', (event) => {
        const visit = event.detail.visit;
        if (visit.method !== 'get') return;
        window.location.assign(visit.url.href);
        return false;
    });
}

createInertiaApp({
    // Layouts build the full title (with the suffix from settings).
    title: (title) => title,
    resolve: (name) => resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx')),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: 'var(--a)',
    },
});
