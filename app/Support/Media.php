<?php

namespace App\Support;

/**
 * Turns a stored path (public disk) or absolute URL into a URL for the frontend.
 */
class Media
{
    public static function url(?string $path): ?string
    {
        return Settings::url($path);
    }
}
