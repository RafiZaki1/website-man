<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Staff extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $table = 'staff';

    protected $fillable = ['user_id', 'name', 'position', 'subject', 'type', 'photo', 'sort', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
