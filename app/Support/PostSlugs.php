<?php

namespace App\Support;

use App\Models\Post;
use App\Models\Redirect;
use Illuminate\Support\Facades\DB;

/**
 * Rebuilds post slugs that are too long or were cut mid-word (the old site stopped at 90 characters),
 * keeps a 301 from every old address and updates internal links that pointed at it.
 */
class PostSlugs
{
    /** Columns that may hold links to a post. */
    private const LINK_COLUMNS = [
        'posts' => ['body'],
        'pages' => ['body'],
        'announcements' => ['url'],
        'stats_items' => ['source_url'],
        'menus' => ['url'],
        'services' => ['url'],
        'programs' => ['url'],
        'home_sections' => ['config'],
    ];

    /** @return array<string, string> old slug => new slug */
    public static function regenerate(): array
    {
        $changed = [];
        // Too long, or shortened earlier under older rules (it is the target of a redirect).
        $shortened = Redirect::where('to_path', 'like', '/berita/%')->pluck('to_path')->map(fn ($p) => substr($p, 8));
        $posts = Post::where(DB::raw('CHAR_LENGTH(slug)'), '>', Slug::MAX)->orWhereIn('slug', $shortened)->orderBy('id')->get(['id', 'title', 'slug']);
        foreach ($posts as $post) {
            $new = Slug::unique($post->title, fn ($s) => Post::where('slug', $s)->whereKeyNot($post->id)->exists());
            if ($new === $post->slug) {
                continue;
            }
            $changed[$post->slug] = $new;
            Post::whereKey($post->id)->update(['slug' => $new]);
            Redirect::record("/berita/{$post->slug}", "/berita/{$new}");
        }

        foreach ($changed as $old => $new) {
            self::replaceLinks("/berita/{$old}", "/berita/{$new}");
        }
        if ($changed) {
            PublicCache::flush();
        }

        return $changed;
    }

    private static function replaceLinks(string $old, string $new): void
    {
        foreach (self::LINK_COLUMNS as $table => $columns) {
            foreach ($columns as $column) {
                // JSON columns store slashes escaped.
                foreach ([[$old, $new], [str_replace('/', '\/', $old), str_replace('/', '\/', $new)]] as [$from, $to]) {
                    // Only whole slugs: the old one must be followed by a quote, a query, an anchor or the end.
                    DB::table($table)->where($column, 'like', '%'.addcslashes($from, '%_\\').'%')->get(['id', $column])
                        ->each(fn ($row) => DB::table($table)->where('id', $row->id)->update([
                            $column => preg_replace('~'.preg_quote($from, '~').'(?=["\'?#\s<]|$)~', $to, $row->{$column}),
                        ]));
                }
            }
        }
    }
}
