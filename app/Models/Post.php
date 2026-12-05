<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use App\Support\Media;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Post extends Model
{
    use FlushesPublicCache, HasFactory;

    public const STATUSES = ['draft', 'published', 'scheduled'];

    protected $fillable = [
        'category_id', 'user_id', 'title', 'slug', 'excerpt', 'body', 'image', 'image_width', 'image_height',
        'status', 'published_at', 'is_featured', 'views', 'wp_id', 'source_url',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'is_featured' => 'boolean',
        'views' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** Visible to the public: published (or scheduled) and the publish time has passed. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->whereIn('status', ['published', 'scheduled'])
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function scopeInCategory(Builder $query, ?string $slug): Builder
    {
        return $slug ? $query->whereHas('category', fn ($q) => $q->where('slug', $slug)) : $query;
    }

    public function readingMinutes(): int
    {
        return max(1, (int) ceil(str_word_count(strip_tags((string) $this->body)) / 200));
    }

    /** Compact shape for cards and lists. */
    public function toCard(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'url' => route('posts.show', $this->slug, false),
            'excerpt' => $this->excerpt,
            'image' => Media::url($this->image),
            'image_width' => $this->image_width,
            'image_height' => $this->image_height,
            'category' => $this->category ? ['name' => $this->category->name, 'slug' => $this->category->slug] : null,
            'published_at' => $this->published_at?->toIso8601String(),
            'reading_minutes' => $this->readingMinutes(),
        ];
    }
}
