<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StatsItem extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $fillable = ['value', 'label', 'source_label', 'source_url', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
