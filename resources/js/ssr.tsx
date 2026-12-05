import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';

/**
 * Renders a page to HTML on the server, so the first response already carries the text, the meta tags
 * and the JSON-LD (for search engines and link previews). site:export starts it while exporting;
 * on a PHP server run it with `php artisan inertia:start-ssr`.
 */
createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => title,
        resolve: (name) => resolvePageComponent(`./Pages/${name}.tsx`, import.meta.glob('./Pages/**/*.tsx')),
        setup: ({ App, props }) => <App {...props} />,
    }),
);
