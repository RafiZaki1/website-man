<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Support\Placeholder;
use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['type', 'title', 'slug', 'description', 'body', 'icon', 'image', 'keywords', 'url', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    /** Whether /program/{slug} has something to show: a long description or related news. */
    public function hasDetailPage(): bool
    {
        return (bool) Placeholder::strip($this->body) || $this->relatedPosts(1)->isNotEmpty();
    }

    /** @return \Illuminate\Support\Collection<int, Program> */
    public static function withDetailPage()
    {
        return static::where('is_active', true)->orderBy('sort')->get()->filter->hasDetailPage()->values();
    }

    /**
     * Published posts whose title or summary names one of the program's keywords.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, Post>
     */
    public function relatedPosts(int $limit = 6)
    {
        $words = array_filter(array_map('trim', explode(',', (string) $this->keywords)));
        if (! $words) {
            return new \Illuminate\Database\Eloquent\Collection;
        }

        return Post::published()->with('category')
            ->where(fn ($q) => collect($words)->each(fn ($w) => $q->orWhere('title', 'like', "%{$w}%")->orWhere('excerpt', 'like', "%{$w}%")))
            ->latest('published_at')->limit($limit)->get();
    }
}
