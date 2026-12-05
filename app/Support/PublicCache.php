<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

/**
 * Versioned cache for public pages. Bumping the version invalidates every key at once,
 * which works on cache stores without tag support (database, file).
 */
class PublicCache
{
    public const VERSION_KEY = 'public-cache.version';

    public static function remember(string $key, \Closure $callback, int $ttl = 3600): mixed
    {
        return Cache::remember(static::key($key), $ttl, $callback);
    }

    public static function key(string $key): string
    {
        return 'public.'.Cache::get(self::VERSION_KEY, 1).'.'.$key;
    }

    public static function flush(): void
    {
        Cache::forever(self::VERSION_KEY, (int) Cache::get(self::VERSION_KEY, 1) + 1);
    }
}
