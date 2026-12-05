<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Album extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['title', 'slug', 'description', 'cover', 'date', 'is_mahad', 'is_published'];

    protected $casts = ['date' => 'date', 'is_mahad' => 'boolean', 'is_published' => 'boolean'];

    public function photos(): HasMany
    {
        return $this->hasMany(Photo::class)->orderBy('sort');
    }
}
