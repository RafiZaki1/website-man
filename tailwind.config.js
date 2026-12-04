import forms from '@tailwindcss/forms';

/**
 * Colours map to CSS variables set from the database (see App\Support\Theme).
 * Components must use these tokens only: p, a, d, t, tl, ln, m, g.
 */
/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            colors: {
                p: 'var(--p)',
                a: 'var(--a)',
                d: 'var(--d)',
                t: 'var(--t)',
                tl: 'var(--tl)',
                ln: 'var(--ln)',
                m: 'var(--m)',
                g: 'var(--g)',
            },
            fontFamily: {
                serif: ['"Fraunces Variable"', 'Georgia', 'serif'],
                sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
            },
            maxWidth: {
                site: '80rem',
            },
        },
    },

    plugins: [forms],
};
