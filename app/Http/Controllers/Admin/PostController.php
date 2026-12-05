<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PostRequest;
use App\Models\Category;
use App\Models\Post;
use App\Models\Redirect;
use App\Services\ImageService;
use App\Support\Media;
use App\Support\Slug;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:tayang,terjadwal,draf'],
            'kategori' => ['nullable', 'integer'],
        ]);

        $posts = Post::query()->with('category:id,name')
            ->when($filters['q'] ?? null, fn ($q, $t) => $q->where('title', 'like', '%'.addcslashes($t, '%_\\').'%'))
            ->when(($filters['status'] ?? null) === 'tayang', fn ($q) => $q->published())
            ->when(($filters['status'] ?? null) === 'terjadwal', fn ($q) => $q->where('status', 'scheduled')->where('published_at', '>', now()))
            ->when(($filters['status'] ?? null) === 'draf', fn ($q) => $q->where('status', 'draft'))
            ->when($filters['kategori'] ?? null, fn ($q, $c) => $q->where('category_id', $c))
            ->orderByRaw('published_at is null desc')->latest('published_at')->latest('id')
            ->paginate(15)->withQueryString()
            ->through(fn (Post $p) => [
                'id' => $p->id,
                'title' => $p->title,
                'url' => route('posts.show', $p->slug, false),
                'image' => Media::url($p->image),
                'category' => $p->category?->name,
                'state' => $this->state($p),
                'published_at' => $p->published_at?->toIso8601String(),
                'views' => $p->views,
                'is_featured' => $p->is_featured,
            ]);

        return Inertia::render('Admin/Posts/Index', [
            'posts' => $posts,
            'filters' => ['q' => $filters['q'] ?? '', 'status' => $filters['status'] ?? '', 'kategori' => (string) ($filters['kategori'] ?? '')],
            'categories' => Category::orderBy('sort')->get(['id', 'name']),
            'counts' => [
                'semua' => Post::count(),
                'tayang' => Post::published()->count(),
                'terjadwal' => Post::where('status', 'scheduled')->where('published_at', '>', now())->count(),
                'draf' => Post::where('status', 'draft')->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return $this->form(new Post(['status' => 'published', 'published_at' => now()]));
    }

    public function store(PostRequest $request): RedirectResponse
    {
        $post = new Post(['user_id' => $request->user()->id]);
        $this->fill($post, $request);

        return redirect()->route('admin.posts.edit', $post)->with('success', 'Berita berhasil disimpan.');
    }

    public function edit(Post $post): Response
    {
        return $this->form($post);
    }

    public function update(PostRequest $request, Post $post): RedirectResponse
    {
        $this->fill($post, $request);

        return redirect()->route('admin.posts.edit', $post)->with('success', 'Perubahan berita disimpan.');
    }

    public function destroy(Post $post): RedirectResponse
    {
        $this->images->delete($post->image);
        $post->delete();

        return redirect()->route('admin.posts.index')->with('success', 'Berita dihapus.');
    }

    protected function form(Post $post): Response
    {
        return Inertia::render('Admin/Posts/Form', [
            'post' => [
                'id' => $post->id,
                'title' => $post->title ?? '',
                'slug' => $post->slug ?? '',
                'category_id' => (string) ($post->category_id ?? ''),
                'excerpt' => $post->excerpt ?? '',
                'body' => $post->body ?? '',
                'status' => $post->status,
                'published_at' => $post->published_at?->timezone(config('app.timezone'))->format('Y-m-d\TH:i') ?? '',
                'is_featured' => (bool) $post->is_featured,
                'image' => Media::url($post->image),
                'source_url' => $post->source_url,
                'url' => $post->exists ? route('posts.show', $post->slug, false) : null,
                'state' => $post->exists ? $this->state($post) : null,
                'views' => $post->views ?? 0,
            ],
            'categories' => Category::orderBy('sort')->get(['id', 'name']),
        ]);
    }

    protected function fill(Post $post, PostRequest $request): void
    {
        $data = $request->validated();
        $body = clean($data['body'] ?? '');
        // Summary comes from the sanitized body; closing block tags become spaces so paragraphs don't run together.
        $text = html_entity_decode(strip_tags(preg_replace('#</(p|h[1-6]|li|blockquote|div|td|th|figcaption)>|<br\s*/?>#i', '$0 ', $body)), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        $post->fill([
            'title' => $data['title'],
            'category_id' => $data['category_id'] ?? null,
            'excerpt' => $data['excerpt'] ?: Str::limit(trim(preg_replace('/\s+/u', ' ', $text)), 220),
            'body' => $body,
            'status' => $data['status'],
            'is_featured' => $request->boolean('is_featured'),
            // A published post without a date goes out now; a draft keeps whatever date was typed.
            'published_at' => $data['published_at'] ?? ($data['status'] === 'published' ? now() : null),
        ]);
        $oldSlug = $post->exists ? $post->getOriginal('slug') : null;
        $post->slug = Slug::unique($data['slug'] ?: $data['title'], fn ($s) => Post::where('slug', $s)->when($post->exists, fn ($q) => $q->whereKeyNot($post->id))->exists());
        // Links already shared keep working when an editor changes the address.
        if ($oldSlug && $oldSlug !== $post->slug) {
            Redirect::record("/berita/{$oldSlug}", "/berita/{$post->slug}");
        }

        if ($request->hasFile('image_file')) {
            $this->images->delete($post->image);
            $post->image = $this->images->store($request->file('image_file'), 'posts', 1600);
            [$post->image_width, $post->image_height] = $this->images->size($post->image);
        } elseif ($request->boolean('image_remove')) {
            $this->images->delete($post->image);
            $post->image = $post->image_width = $post->image_height = null;
        }

        $post->save();

        // One lead story at a time: marking a post as featured releases the previous one.
        if ($post->is_featured) {
            Post::whereKeyNot($post->id)->where('is_featured', true)->update(['is_featured' => false]);
        }
    }


    /** Tayang, Terjadwal or Draf, as the public site would treat the post right now. */
    protected function state(Post $p): string
    {
        if ($p->status === 'draft') {
            return 'draf';
        }

        return $p->published_at && $p->published_at->isFuture() ? 'terjadwal' : ($p->published_at ? 'tayang' : 'draf');
    }
}
