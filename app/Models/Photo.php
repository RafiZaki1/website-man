<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Photo extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['album_id', 'path', 'caption', 'width', 'height', 'sort'];

    protected $casts = ['width' => 'integer', 'height' => 'integer'];

    public function album(): BelongsTo
    {
        return $this->belongsTo(Album::class);
    }
}
