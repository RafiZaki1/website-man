<?php

namespace App\Http\Controllers;

use App\Models\Achievement;
use App\Models\Album;
use App\Models\Alumnus;
use App\Models\Announcement;
use App\Models\Category;
use App\Models\Event;
use App\Models\HomeSection;
use App\Models\LibraryCategory;
use App\Models\Magazine;
use App\Models\Post;
use App\Models\Program;
use App\Models\Service;
use App\Models\Staff;
use App\Models\StatsItem;
use App\Support\Media;
use App\Support\PublicCache;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $sections = PublicCache::remember('home', fn () => HomeSection::where('is_active', true)
            ->orderBy('sort')
            ->get()
            ->map(fn (HomeSection $s) => [
                'key' => $s->key,
                'title' => $s->title,
                'subtitle' => $s->subtitle,
                'config' => $s->config ?? [],
                'data' => $this->data($s),
            ])
            // Sections with nothing to show are dropped rather than rendered empty.
            ->filter(fn ($s) => $s['data'] !== null)
            ->values()
            ->all(), 600);

        return Inertia::render('Home', ['sections' => $sections]);
    }

    protected function data(HomeSection $section): ?array
    {
        $config = $section->config ?? [];

        return match ($section->key) {
            'announcement' => $this->announcement(),
            'hero' => $this->hero(),
            'stats' => $this->nonEmpty(StatsItem::where('is_active', true)->orderBy('sort')->get(['value', 'label', 'source_label', 'source_url'])->toArray()),
            'news' => $this->news((int) ($config['limit'] ?? 8)),
            'services' => $this->nonEmpty(Service::where('group', 'utama')->where('is_active', true)->orderBy('sort')->get(['title', 'description', 'url', 'icon'])->toArray()),
            'achievements' => $this->achievements((int) ($config['limit'] ?? 4)),
            'profile' => [],
            'programs' => [
                'unggulan' => Program::where('type', 'unggulan')->where('is_active', true)->orderBy('sort')->get(['title', 'slug', 'description'])->toArray(),
                'bidang' => Program::where('type', 'bidang')->where('is_active', true)->orderBy('sort')->get(['title', 'slug'])->toArray(),
            ],
            'integrity' => ['services' => Service::where('group', 'publik')->where('is_active', true)->orderBy('sort')->get(['title', 'tag', 'url'])->toArray()],
            'mahad' => [],
            'gallery' => $this->gallery((int) ($config['limit'] ?? 4)),
            'library' => $this->nonEmpty(LibraryCategory::where('is_active', true)->orderBy('sort')->get(['name', 'slug', 'code', 'url'])->toArray()),
            'staff' => ['items' => Staff::where('is_active', true)->orderBy('sort')->limit(4)->get(['name', 'position', 'subject', 'photo'])
                ->map(fn ($s) => [...$s->toArray(), 'photo' => Media::url($s->photo)])->all()],
            'alumni' => $this->nonEmpty(Alumnus::where('is_published', true)->orderBy('sort')->limit(3)->get(['name', 'graduation_year', 'current', 'quote', 'photo'])->toArray()),
            'agenda' => $this->agenda(),
            default => null,
        };
    }

    protected function nonEmpty(array $items): ?array
    {
        return $items ? ['items' => $items] : null;
    }

    protected function announcement(): ?array
    {
        $a = Announcement::current()->where('show_in_bar', true)->orderBy('sort')->latest()->first();

        return $a ? $a->only(['title', 'body', 'url', 'url_label']) : null;
    }

    /** The featured story plus two more recent posters for the hero collage. */
    protected function hero(): array
    {
        $cover = $this->featured();
        $stack = Post::published()->with('category')->whereNotNull('image')
            ->when($cover, fn ($q) => $q->where('id', '!=', $cover->id))
            ->latest('published_at')->limit(2)->get();

        return ['cover' => $cover?->toCard(), 'stack' => $stack->map->toCard()->all()];
    }

    protected function featured(): ?Post
    {
        return Post::published()->with('category')->orderByDesc('is_featured')->latest('published_at')->first();
    }

    protected function news(int $limit): ?array
    {
        $featuredId = $this->featured()?->id;
        $latest = Post::published()->with('category')->where('id', '!=', $featuredId)->latest('published_at')->limit($limit)->get();
        if ($latest->isEmpty()) {
            return null;
        }

        $tabs = Category::whereHas('posts', fn ($q) => $q->published())->orderBy('sort')->get()
            ->map(fn (Category $c) => [
                'name' => $c->name,
                'slug' => $c->slug,
                'posts' => $c->posts()->published()->with('category')->latest('published_at')->limit(4)->get()->map->toCard()->all(),
            ])->all();

        return [
            'items' => $latest->map->toCard()->all(),
            'tabs' => $tabs,
            'total' => Post::published()->count(),
        ];
    }

    protected function achievements(int $limit): ?array
    {
        $items = Achievement::with('post:id,slug')->where('is_active', true)->orderBy('sort')->limit($limit)->get()
            ->map(fn (Achievement $a) => [
                'title' => $a->title,
                'holder' => $a->holder,
                'level' => $a->level,
                'year' => $a->year,
                'image' => Media::url($a->image),
                'url' => $a->post ? route('posts.show', $a->post->slug, false) : null,
            ])->all();

        return $this->nonEmpty($items);
    }

    protected function gallery(int $limit): ?array
    {
        $albums = Album::where('is_published', true)->withCount('photos')->latest('date')->limit($limit)->get()
            ->map(fn (Album $a) => [
                'title' => $a->title,
                'slug' => $a->slug,
                'date' => $a->date?->toDateString(),
                'cover' => Media::url($a->cover),
                'photos_count' => $a->photos_count,
            ])->all();
        $magazines = Magazine::where('is_published', true)->latest('id')->limit(4)->get()
            ->map(fn (Magazine $m) => ['title' => $m->title, 'edition' => $m->edition, 'cover' => Media::url($m->cover), 'url' => $m->url ?: Media::url($m->pdf)])
            ->all();

        return $albums || $magazines ? ['albums' => $albums, 'magazines' => $magazines] : null;
    }

    protected function agenda(): array
    {
        $map = fn (Event $e) => $e->only(['title', 'location', 'all_day']) + [
            'starts_at' => $e->starts_at->toIso8601String(),
            'ends_at' => $e->ends_at?->toIso8601String(),
        ];

        $upcoming = Event::where('is_active', true)->where(fn ($q) => $q->where('ends_at', '>=', now())->orWhere('starts_at', '>=', now()))
            ->orderBy('starts_at')->limit(4)->get()->map($map)->all();

        return [
            'upcoming' => $upcoming,
            'past' => $upcoming ? [] : Event::where('is_active', true)->where('starts_at', '<', now())->latest('starts_at')->limit(3)->get()->map($map)->all(),
        ];
    }
}
