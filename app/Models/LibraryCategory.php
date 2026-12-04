<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LibraryCategory extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['name', 'slug', 'code', 'description', 'url', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
