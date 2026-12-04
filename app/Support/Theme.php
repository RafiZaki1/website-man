<?php

namespace App\Support;

/**
 * Derives the full palette from two brand colours.
 * Components only ever reference the CSS variables produced here.
 */
class Theme
{
    public const DEFAULT_PRIMARY = '#0B5D4B';

    public const DEFAULT_ACCENT = '#E3B94F';

    /**
     * @return array<string, string> variable name (without --) => hex
     */
    public static function palette(?string $primary = null, ?string $accent = null): array
    {
        $p = static::normalize($primary) ?? static::normalize(static::DEFAULT_PRIMARY);
        $a = static::normalize($accent) ?? static::normalize(static::DEFAULT_ACCENT);

        return [
            'p' => $p,
            'a' => $a,
            // Warm "paper" neutrals: each is a warm base with a trace of the primary,
            // so every surface still belongs to the brand colour.
            'd' => static::mix($p, '#000000', 0.50),
            't' => static::mix($p, '#efe7d4', 0.975),
            'tl' => static::mix($p, '#e5dbc3', 0.96),
            'ln' => static::mix($p, '#ded3bb', 0.97),
            'm' => static::mix($p, '#5b4b33', 0.60),
            'g' => static::mix($p, '#f8f4e9', 0.985),
            'w' => static::mix($p, '#fffdf7', 0.995),
        ];
    }

    public static function fromSettings(): array
    {
        return static::palette(Settings::get('theme_primary'), Settings::get('theme_accent'));
    }

    public static function css(?array $palette = null): string
    {
        $palette ??= static::fromSettings();

        return implode(';', array_map(
            fn ($k, $v) => "--{$k}:{$v}",
            array_keys($palette),
            $palette,
        ));
    }

    /** Mix $base toward $other by $weight (0..1 = share of $other). */
    public static function mix(string $base, string $other, float $weight): string
    {
        [$r1, $g1, $b1] = static::rgb($base);
        [$r2, $g2, $b2] = static::rgb($other);

        $c = fn ($x, $y) => (int) round($x * (1 - $weight) + $y * $weight);

        return sprintf('#%02x%02x%02x', $c($r1, $r2), $c($g1, $g2), $c($b1, $b2));
    }

    /** WCAG 2.x contrast ratio between two colours. */
    public static function contrast(string $fg, string $bg): float
    {
        $l1 = static::luminance($fg);
        $l2 = static::luminance($bg);

        return round((max($l1, $l2) + 0.05) / (min($l1, $l2) + 0.05), 2);
    }

    public static function normalize(?string $hex): ?string
    {
        if (! $hex || ! preg_match('/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i', trim($hex), $m)) {
            return null;
        }
        $h = $m[1];
        if (strlen($h) === 3) {
            $h = $h[0].$h[0].$h[1].$h[1].$h[2].$h[2];
        }

        return '#'.strtolower($h);
    }

    /** @return array{int,int,int} */
    protected static function rgb(string $hex): array
    {
        $h = ltrim(static::normalize($hex) ?? '#000000', '#');

        return [hexdec(substr($h, 0, 2)), hexdec(substr($h, 2, 2)), hexdec(substr($h, 4, 2))];
    }

    protected static function luminance(string $hex): float
    {
        $ch = array_map(function ($v) {
            $v /= 255;

            return $v <= 0.03928 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4;
        }, static::rgb($hex));

        return 0.2126 * $ch[0] + 0.7152 * $ch[1] + 0.0722 * $ch[2];
    }
}
