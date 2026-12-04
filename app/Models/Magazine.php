<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Magazine extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['title', 'edition', 'cover', 'pdf', 'url', 'published_at', 'is_published'];

    protected $casts = ['published_at' => 'date', 'is_published' => 'boolean'];
}
