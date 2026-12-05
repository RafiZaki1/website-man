<?php

return [
    // Public address of the site, used for canonical links, Open Graph and the sitemap. No trailing slash.
    'url' => rtrim((string) env('SITE_URL', env('APP_URL', 'http://localhost')), '/'),

    // false on the demo (*.vercel.app): robots.txt disallows everything, every page says noindex
    // and the sitemap is empty. Set SITE_INDEXABLE=true only on the real domain at go-live.
    'indexable' => (bool) env('SITE_INDEXABLE', false),

    // "Terbit pertama di situs lama" under imported articles. Off unless asked for (e.g. on the demo).
    'show_source_link' => (bool) env('SITE_SHOW_SOURCE_LINK', false),
];
