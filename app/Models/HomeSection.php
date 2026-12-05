<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomeSection extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['key', 'title', 'subtitle', 'sort', 'is_active', 'config'];

    protected $casts = ['is_active' => 'boolean', 'config' => 'array'];
}
