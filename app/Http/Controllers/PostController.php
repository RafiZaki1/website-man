<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Category;
use App\Models\Post;
use App\Support\Media;
use App\Support\PublicCache;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'tahun' => ['nullable', 'integer', 'min:1990', 'max:2100'],
            'kategori' => ['nullable', 'string', 'max:60'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $posts = Post::published()->with('category')
            ->inCategory($filters['kategori'] ?? null)
            ->when($filters['tahun'] ?? null, fn ($q, $year) => $q->whereYear('published_at', $year))
            ->when($filters['q'] ?? null, fn ($q, $term) => $q->where(fn ($w) => $w
                ->where('title', 'like', "%{$term}%")
                ->orWhere('excerpt', 'like', "%{$term}%")))
            ->latest('published_at')
            ->paginate(13)
            ->withQueryString()
            ->through(fn (Post $p) => $p->toCard());

        $sidebar = PublicCache::remember('posts.sidebar', fn () => [
            'popular' => Post::published()->with('category')->orderByDesc('views')->latest('published_at')->limit(5)->get()->map->toCard()->all(),
            'announcements' => Announcement::current()->latest()->limit(3)->get(['title', 'url', 'created_at'])->toArray(),
            'categories' => Category::withCount(['posts' => fn ($q) => $q->published()])->orderBy('sort')->get(['name', 'slug'])
                ->filter(fn ($c) => $c->posts_count > 0)->values()->toArray(),
            'years' => Post::published()->selectRaw('YEAR(published_at) as y')->distinct()->orderByDesc('y')->pluck('y')->all(),
        ]);

        return Inertia::render('Posts/Index', [
            'posts' => $posts,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'tahun' => isset($filters['tahun']) ? (int) $filters['tahun'] : null,
                'kategori' => $filters['kategori'] ?? null,
            ],
            ...$sidebar,
        ]);
    }

    public function show(Post $post): Response
    {
        abort_unless(Post::published()->whereKey($post->id)->exists(), 404);

        // Count a view once per session, so refreshes do not inflate the popular list.
        $seen = session()->get('viewed_posts', []);
        if (! in_array($post->id, $seen, true)) {
            $post->increment('views');
            session()->put('viewed_posts', [...array_slice($seen, -50), $post->id]);
        }

        $post->load('category');
        $related = Post::published()->with('category')
            ->where('id', '!=', $post->id)
            ->when($post->category_id, fn ($q) => $q->where('category_id', $post->category_id))
            ->latest('published_at')->limit(4)->get()->map->toCard()->all();

        // Neighbours in publication order, for the "older / newer" links at the end of the article.
        $older = Post::published()->where('published_at', '<', $post->published_at)->latest('published_at')->first(['title', 'slug']);
        $newer = Post::published()->where('published_at', '>', $post->published_at)->oldest('published_at')->first(['title', 'slug']);

        return Inertia::render('Posts/Show', [
            'post' => [
                ...$post->toCard(),
                'body' => $post->body,
                'source_url' => $post->source_url,
                'absolute_url' => route('posts.show', $post->slug),
                'image_absolute' => $post->image ? url(Media::url($post->image)) : null,
            ],
            'related' => $related,
            'older' => $older?->only(['title', 'slug']),
            'newer' => $newer?->only(['title', 'slug']),
        ]);
    }
}
