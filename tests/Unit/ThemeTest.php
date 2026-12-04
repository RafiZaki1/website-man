<?php

use App\Support\Theme;

it('derives the palette from primary and accent', function () {
    $pal = Theme::palette('#0B5D4B', '#E3B94F');

    expect($pal)->toMatchArray([
        'p' => '#0b5d4b',
        'a' => '#e3b94f',
        'd' => '#062f26', // 50% black
        't' => '#e9e4d1', // 97.5% warm sand
        'tl' => '#dcd6be', // 96% warm tan
        'ln' => '#d8cfb8', // 97% warm rule
        'm' => '#3b523d', // 60% warm brown
        'g' => '#f4f2e7', // 98.5% paper
        'w' => '#fefcf6', // 99.5% light paper
    ]);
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
    expect(Theme::css(Theme::palette()))->toContain('--p:#0b5d4b')->toContain('--g:#f4f2e7');
});
