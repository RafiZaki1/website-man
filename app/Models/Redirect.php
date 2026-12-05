<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Redirect extends Model
{
    protected $fillable = ['from_path', 'to_path'];

    /** Records that $from moved to $to, and points older redirects to $from straight at $to (no chains). */
    public static function record(string $from, string $to): void
    {
        if ($from === $to) {
            return;
        }
        static::where('to_path', $from)->update(['to_path' => $to]);
        static::where('from_path', $to)->delete();
        static::updateOrCreate(['from_path' => $from], ['to_path' => $to]);
    }

    public static function target(string $path): ?string
    {
        return static::where('from_path', '/'.ltrim($path, '/'))->value('to_path');
    }
}
