<?php

namespace App\Http\Controllers;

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

        return $page?->only(['title', 'slug', 'summary', 'body']);
    }

    public function page_show(string $slug): Response
    {
        $page = Page::where('slug', $slug)->where('is_published', true)->firstOrFail();

        return Inertia::render('Site/Page', [
            'page' => [...$page->only(['title', 'slug', 'summary', 'body', 'meta_description']), 'image' => Media::url($page->image)],
            'others' => Page::where('is_published', true)->where('id', '!=', $page->id)->orderBy('id')->get(['title', 'slug'])->all(),
            // The history page opens with the same founding timeline the home page shows.
            'timeline' => $slug === 'sejarah' ? (HomeSection::where('key', 'profile')->first()?->config['timeline'] ?? []) : [],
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
        return Inertia::render('Site/Programs', [
            'unggulan' => Program::where('type', 'unggulan')->where('is_active', true)->orderBy('sort')->get(['title', 'slug', 'description', 'url']),
            'bidang' => Program::where('type', 'bidang')->where('is_active', true)->orderBy('sort')->get(['title', 'slug', 'description', 'url']),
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

    public function staff(Request $request): Response
    {
        $subject = $request->string('mapel')->toString() ?: null;

        return Inertia::render('Site/Staff', [
            'staff' => Staff::where('is_active', true)
                ->when($subject, fn ($q) => $q->where('subject', $subject))
                ->orderBy('sort')->orderBy('name')->get(['name', 'position', 'subject', 'type', 'photo'])
                ->map(fn ($s) => [...$s->toArray(), 'photo' => Media::url($s->photo)]),
            'subjects' => Staff::where('is_active', true)->whereNotNull('subject')->distinct()->orderBy('subject')->pluck('subject'),
            'filter' => $subject,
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
