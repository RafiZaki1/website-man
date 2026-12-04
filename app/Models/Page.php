<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['title', 'slug', 'summary', 'body', 'image', 'meta_description', 'is_published'];

    protected $casts = ['is_published' => 'boolean'];
}
