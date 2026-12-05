<?php

namespace App\Models;

use App\Models\Concerns\FlushesPublicCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Alumnus extends Model
{
    use FlushesPublicCache, HasFactory;

    protected $table = 'alumni';

    protected $fillable = ['name', 'graduation_year', 'current', 'quote', 'photo', 'sort', 'is_published'];

    protected $casts = ['is_published' => 'boolean', 'graduation_year' => 'integer'];
}
