import forms from '@tailwindcss/forms';

/**
 * Colours map to CSS variables set from the database (see App\Support\Theme).
 * Components must use these tokens only: p, a, d, t, tl, ln, m, g, w.
 */
// color-mix lets opacity modifiers (border-d/20) work on colours held in CSS variables.
const c = (name) => `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            // Default border colour follows the palette instead of Tailwind's cool grey.
            borderColor: { DEFAULT: 'var(--ln)' },
            colors: {
                p: c('p'),
                a: c('a'),
                d: c('d'),
                t: c('t'),
                tl: c('tl'),
                ln: c('ln'),
                m: c('m'),
                g: c('g'),
                w: c('w'),
            },
            fontFamily: {
                // Headings use the same clean sans as the body (portal look); "serif" is kept as the heading alias.
                serif: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
                sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
            },
            maxWidth: {
                site: '80rem',
            },
        },
    },

    plugins: [forms],
};
