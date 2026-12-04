<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['group', 'title', 'description', 'url', 'icon', 'tag', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
