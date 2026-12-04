<?php

namespace App\Models\Concerns;

use App\Support\PublicCache;

/**
 * Any change to public content invalidates the cached home page and listings.
 */
trait FlushesPublicCache
{
    protected static function bootFlushesPublicCache(): void
    {
        static::saved(fn () => PublicCache::flush());
        static::deleted(fn () => PublicCache::flush());
    }
}
