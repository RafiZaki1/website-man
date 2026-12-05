<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Route;

class Menu extends Model
{
    use HasFactory;

    public const LOCATIONS = ['header', 'topbar', 'footer'];

    public const CACHE_KEY = 'menus.tree';

    protected $fillable = ['parent_id', 'label', 'url', 'route', 'sort', 'is_active', 'location', 'new_tab'];

    protected $casts = [
        'is_active' => 'boolean',
        'new_tab' => 'boolean',
        'sort' => 'integer',
    ];

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget(self::CACHE_KEY));
        static::deleted(fn () => Cache::forget(self::CACHE_KEY));
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('sort');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /** Resolve the link target: named route wins when it exists, else the stored URL. */
    public function href(): ?string
    {
        if ($this->route && Route::has($this->route)) {
            return route($this->route, [], false);
        }

        return $this->url;
    }

    /**
     * Active menu trees keyed by location, cached until a menu changes.
     *
     * @return array<string, array<int, array<string, mixed>>>
     */
    public static function tree(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $items = self::active()->orderBy('sort')->orderBy('id')->get();
            $byParent = $items->groupBy(fn (Menu $m) => $m->parent_id ?? 0);

            $build = function (int $parentId) use (&$build, $byParent): array {
                return ($byParent[$parentId] ?? collect())->map(fn (Menu $m) => [
                    'id' => $m->id,
                    'label' => $m->label,
                    'href' => $m->href(),
                    'new_tab' => $m->new_tab,
                    'children' => $build($m->id),
                ])->values()->all();
            };

            $tree = array_fill_keys(self::LOCATIONS, []);
            foreach (($byParent[0] ?? collect())->groupBy('location') as $location => $roots) {
                $tree[$location] = $roots->map(fn (Menu $m) => [
                    'id' => $m->id,
                    'label' => $m->label,
                    'href' => $m->href(),
                    'new_tab' => $m->new_tab,
                    'children' => $build($m->id),
                ])->values()->all();
            }

            return $tree;
        });
    }
}
