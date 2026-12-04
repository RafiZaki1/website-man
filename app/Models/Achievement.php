<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Achievement extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['post_id', 'title', 'holder', 'level', 'year', 'image', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean', 'year' => 'integer'];

    public function post(): BelongsTo
    {
        return $this->belongsTo(Post::class);
    }
}
