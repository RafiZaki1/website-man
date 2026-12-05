<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['title', 'description', 'location', 'starts_at', 'ends_at', 'all_day', 'is_active'];

    protected $casts = ['starts_at' => 'datetime', 'ends_at' => 'datetime', 'all_day' => 'boolean', 'is_active' => 'boolean'];
}
