<?php

namespace App\Http\Controllers;

use App\Models\Achievement;
use App\Models\Album;
use App\Models\Alumnus;
use App\Models\HomeSection;
use App\Models\LibraryCategory;
use App\Models\Magazine;
use App\Models\Page;
use App\Models\Post;
use App\Models\Program;
use App\Models\Staff;
use App\Support\Media;
use App\Support\Placeholder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Public pages that list one kind of content each.
 */
class SiteController extends Controller
{
    protected function page(string $slug): ?array
    {
        $page = Page::where('slug', $slug)->where('is_published', true)->first();
        if (! $page) {
            return null;
        }

        return [...$page->only(['title', 'slug']), 'summary' => Placeholder::text($page->summary), 'body' => Placeholder::strip($page->body)];
    }

    public function page_show(string $slug): Response
    {
        $page = Page::where('slug', $slug)->where('is_published', true)->firstOrFail();

        return Inertia::render('Site/Page', [
            'page' => [...$page->only(['title', 'slug', 'meta_description']), 'summary' => Placeholder::text($page->summary), 'body' => Placeholder::strip($page->body), 'image' => Media::url($page->image)],
            'others' => Page::where('is_published', true)->where('id', '!=', $page->id)->orderBy('id')->get(['title', 'slug'])->all(),
            // The history page opens with the same founding timeline the home page shows.
            'timeline' => $slug === 'sejarah' ? (HomeSection::where('key', 'profile')->first()?->config['timeline'] ?? []) : [],
        ]);
    }

    /** Student achievements, highest level first within each year; filtered by level and year in the browser. */
    public function achievements(): Response
    {
        $rank = array_flip(['internasional', 'nasional', 'provinsi', 'kota', 'kabupaten']);
        $items = Achievement::with('post:id,slug,image,image_width,image_height')->where('is_active', true)->get()
            ->sortBy([['year', 'desc'], fn ($a, $b) => ($rank[$a->level] ?? 9) <=> ($rank[$b->level] ?? 9), ['sort', 'asc']])
            ->map(fn (Achievement $a) => [
                'id' => $a->id,
                'title' => $a->title,
                'holder' => $a->holder,
                'level' => $a->level,
                'year' => $a->year,
                // An achievement without its own photo borrows the poster of the article about it.
                'image' => Media::url($a->image ?: $a->post?->image),
                'url' => $a->post ? route('posts.show', $a->post->slug, false) : null,
            ])->values()->all();

        return Inertia::render('Site/Achievements', [
            'items' => $items,
            'stories' => Post::published()->with('category')->inCategory('prestasi')->latest('published_at')->limit(3)->get()->map->toCard()->all(),
        ]);
    }

    public function profile(): Response
    {
        $profile = HomeSection::where('key', 'profile')->first();

        return Inertia::render('Site/Profile', [
            'sambutan' => $this->page('sambutan'),
            'profil' => $this->page('profil-visi-misi'),
            'sejarah' => $this->page('sejarah'),
            'head' => $profile?->config ?? [],
        ]);
    }

    public function programs(): Response
    {
        $card = fn (Program $p) => [
            'title' => $p->title,
            'slug' => $p->slug,
            'summary' => Placeholder::text($p->description),
            'icon' => $p->icon,
            'url' => $p->url,
            // The detail page exists once there is something to read on it.
            'has_page' => $p->hasDetailPage(),
        ];
        $active = Program::where('is_active', true)->orderBy('sort')->get();

        return Inertia::render('Site/Programs', [
            'unggulan' => $active->where('type', 'unggulan')->map($card)->values(),
            'bidang' => $active->where('type', 'bidang')->map($card)->values(),
        ]);
    }

    public function program(string $slug): Response
    {
        $program = Program::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $body = Placeholder::strip($program->body);
        $related = $program->relatedPosts();
        abort_if(! $body && $related->isEmpty(), 404);

        return Inertia::render('Site/Program', [
            'program' => [
                'title' => $program->title,
                'type' => $program->type,
                'summary' => Placeholder::text($program->description),
                'body' => $body,
                'icon' => $program->icon,
                'image' => Media::url($program->image),
                'url' => $program->url,
            ],
            'related' => $related->map->toCard()->all(),
            'others' => Program::where('is_active', true)->whereKeyNot($program->id)->orderBy('type', 'desc')->orderBy('sort')->get(['title', 'slug']),
        ]);
    }

    public function gallery(): Response
    {
        $albums = Album::where('is_published', true)->with('photos')->latest('date')->get()->map(fn (Album $a) => [
            'title' => $a->title,
            'slug' => $a->slug,
            'date' => $a->date?->toDateString(),
            'description' => $a->description,
            'cover' => Media::url($a->cover),
            'photos' => $a->photos->map(fn ($p) => [
                'src' => Media::url($p->path),
                'caption' => $p->caption,
                'width' => $p->width,
                'height' => $p->height,
            ])->all(),
        ]);

        return Inertia::render('Site/Gallery', ['albums' => $albums]);
    }

    public function magazines(): Response
    {
        return Inertia::render('Site/Magazines', [
            'magazines' => Magazine::where('is_published', true)->latest('id')->get()->map(fn (Magazine $m) => [
                'title' => $m->title,
                'edition' => $m->edition,
                'cover' => Media::url($m->cover),
                'url' => $m->url,
                'pdf' => Media::url($m->pdf),
            ]),
        ]);
    }

    public function library(): Response
    {
        return Inertia::render('Site/Library', [
            'about' => $this->page('tentang-perpustakaan'),
            'categories' => LibraryCategory::where('is_active', true)->orderBy('sort')->get(['name', 'slug', 'code', 'description', 'url']),
            'config' => HomeSection::where('key', 'library')->value('config') ?? [],
        ]);
    }

    public function alumni(): Response
    {
        return Inertia::render('Site/Alumni', [
            'alumni' => Alumnus::where('is_published', true)->orderBy('sort')->get(['name', 'graduation_year', 'current', 'quote', 'photo'])
                ->map(fn ($a) => [...$a->toArray(), 'photo' => Media::url($a->photo)]),
            'stories' => Post::published()->with('category')->where('title', 'like', '%alumni%')->latest('published_at')->limit(6)->get()->map->toCard(),
        ]);
    }

    public function mahad(): Response
    {
        return Inertia::render('Site/Mahad', [
            'page' => $this->page('mahad-fazat'),
            'section' => HomeSection::where('key', 'mahad')->first(['title', 'subtitle', 'config']),
            'posts' => Post::published()->with('category')->inCategory('mahad')->latest('published_at')->limit(6)->get()->map->toCard(),
        ]);
    }
}
