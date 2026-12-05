<?php

namespace App\Support;

/**
 * Text that is waiting for the madrasah's data ("[ISI: ...]", "[placeholder ...]", "belum tersedia", "Lorem", "TBD")
 * never reaches visitors: whole paragraphs and list items holding it are dropped from public HTML.
 */
class Placeholder
{
    private const PATTERN = '~^\s*\[|\[ISI:|belum tersedia|lorem ipsum|\bTBD\b~iu';

    public static function is(?string $text): bool
    {
        return $text !== null && preg_match(self::PATTERN, html_entity_decode(strip_tags($text))) === 1;
    }

    public static function strip(?string $html): ?string
    {
        if ($html === null) {
            return null;
        }
        $out = preg_replace_callback('~<(p|li|h[2-4])\b[^>]*>(.*?)</\1>~is', fn ($m) => self::is($m[2]) ? '' : $m[0], $html);

        // A list emptied by the step above goes too.
        return trim(preg_replace('~<(ul|ol)\b[^>]*>\s*</\1>~i', '', $out));
    }

    /** null when the value is only a placeholder. */
    public static function text(?string $text): ?string
    {
        return self::is($text) ? null : $text;
    }
}
