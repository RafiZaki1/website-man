<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

/**
 * Cached key/value access to the settings table.
 */
class Settings
{
    public const CACHE_KEY = 'settings.all';

    /** @var array<string, array{value: mixed, type: string, public: bool}>|null */
    protected static ?array $memo = null;

    /** @return array<string, array{value: mixed, type: string, public: bool}> */
    public static function all(): array
    {
        if (static::$memo !== null) {
            return static::$memo;
        }

        return static::$memo = Cache::rememberForever(self::CACHE_KEY, function () {
            if (! Schema::hasTable('settings')) {
                return [];
            }

            return Setting::query()->get(['key', 'value', 'type', 'is_public'])
                ->mapWithKeys(fn (Setting $s) => [$s->key => [
                    'value' => static::cast($s->value, $s->type),
                    'type' => $s->type,
                    'public' => $s->is_public,
                ]])->all();
        });
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $value = static::all()[$key]['value'] ?? null;

        return $value === null || $value === '' ? $default : $value;
    }

    /**
     * Public settings for the frontend; image paths become absolute URLs.
     *
     * @return array<string, mixed>
     */
    public static function public(): array
    {
        $out = [];
        foreach (static::all() as $key => $row) {
            if (! $row['public']) {
                continue;
            }
            $out[$key] = $row['type'] === 'image' ? static::url($row['value']) : $row['value'];
        }

        return $out;
    }

    public static function url(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        // Root-relative, so the same page works on any host (local, tunnel, production).
        return '/storage/'.ltrim($path, '/');
    }

    public static function flush(): void
    {
        static::$memo = null;
        Cache::forget(self::CACHE_KEY);
    }

    protected static function cast(?string $value, string $type): mixed
    {
        return match ($type) {
            'boolean' => $value === null ? null : filter_var($value, FILTER_VALIDATE_BOOLEAN),
            default => $value,
        };
    }
}
