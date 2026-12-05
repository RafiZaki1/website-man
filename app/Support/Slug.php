<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Readable URL slugs: at most MAX characters, cut between words (never mid-word) and not ending on a joining word.
 */
final class Slug
{
    public const MAX = 80;

    /** Words a shortened slug should not end on ("...pembangunan-dan" reads as cut off). */
    public const DANGLING = ['dan', 'di', 'ke', 'dari', 'yang', 'untuk', 'dengan', 'atau', 'pada', 'oleh', 'dalam', 'bagi', 'serta', 'sebagai', 'melalui', 'hingga'];

    public static function make(string $text, int $max = self::MAX): string
    {
        // "2026/2027" or "OSIM/MPK" should keep both words apart instead of running them together.
        $slug = Str::slug(str_replace(['/', '\\'], ' ', $text));
        if (strlen($slug) <= $max) {
            return $slug;
        }

        // Keep one extra character so a hyphen right at the limit still counts as a word boundary.
        $cut = substr($slug, 0, $max + 1);
        $space = strrpos($cut, '-');
        $words = explode('-', $space ? substr($cut, 0, $space) : substr($slug, 0, $max));
        while (count($words) > 3 && in_array(end($words), self::DANGLING, true)) {
            array_pop($words);
        }

        return implode('-', $words);
    }

    /**
     * A slug from $text that $taken() does not report as used; a numeric suffix is added inside the limit.
     *
     * @param  callable(string): bool  $taken
     */
    public static function unique(string $text, callable $taken, int $max = self::MAX): string
    {
        $candidate = self::make($text, $max) ?: Str::lower(Str::random(8));
        for ($i = 2; $taken($candidate); $i++) {
            $candidate = self::make($text, $max - strlen("-{$i}"))."-{$i}";
        }

        return $candidate;
    }
}
