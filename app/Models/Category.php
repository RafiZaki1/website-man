<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['name', 'slug', 'sort'];

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }
}
