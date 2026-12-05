<?php

use App\Support\Theme;

it('derives the palette from primary and accent', function () {
    $pal = Theme::palette('#0B5D4B', '#E3B94F');

    expect($pal)->toMatchArray([
        'p' => '#0b5d4b',
        'a' => '#e3b94f',
        'd' => '#062f26', // 50% black
        't' => '#e0f2ea', // mint tint
        'tl' => '#c8e6d9', // stronger mint
        'ln' => '#d8e1de', // cool rule
        'm' => '#49615b', // muted text
        'g' => '#f8fbf9', // near-white page
        'w' => '#ffffff',
    ]);
});

it('keeps muted text readable on every light surface', function () {
    $pal = Theme::palette();
    foreach (['t', 'tl', 'g', 'w'] as $bg) {
        expect(Theme::contrast($pal['m'], $pal[$bg]))->toBeGreaterThanOrEqual(4.5);
    }
});

it('falls back to defaults for invalid colours', function () {
    expect(Theme::palette('nope', null)['p'])->toBe('#0b5d4b')
        ->and(Theme::palette('#abc', null)['p'])->toBe('#aabbcc');
});

it('computes WCAG contrast ratios', function () {
    expect(Theme::contrast('#000000', '#ffffff'))->toBe(21.0)
        ->and(Theme::contrast('#ffffff', '#0b5d4b'))->toBeGreaterThan(4.5);
});

it('renders css variables', function () {
    expect(Theme::css(Theme::palette()))->toContain('--p:#0b5d4b')->toContain('--g:#f8fbf9');
});
