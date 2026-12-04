<?php

use App\Support\Theme;

it('derives the palette from primary and accent', function () {
    $pal = Theme::palette('#0B5D4B', '#E3B94F');

    expect($pal)->toMatchArray([
        'p' => '#0b5d4b',
        'a' => '#e3b94f',
        'd' => '#062f26', // 50% black
        't' => '#e9f0ef', // 91% white
        'tl' => '#d8e5e2', // 84% white
        'ln' => '#dde8e6', // 86% white
        'm' => '#375851', // 60% #555
        'g' => '#f3f5ee', // 96% #fdfbf5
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
    expect(Theme::css(Theme::palette()))->toContain('--p:#0b5d4b')->toContain('--g:#f3f5ee');
});
