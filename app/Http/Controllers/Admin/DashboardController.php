<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use App\Models\Album;
use App\Models\Announcement;
use App\Models\Event;
use App\Models\Page;
use App\Models\Post;
use App\Models\Staff;
use App\Support\Settings;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin overview, laid out after the SMAN 1 Mojokerto panel: greeting, KPI cards, a 12-month chart,
 * things that need attention, and breakdowns. Every number comes from the database.
 */
class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $now = now();
        $monthStart = $now->copy()->startOfMonth();

        $published = Post::published();
        $kpis = [
            ['label' => 'Berita tayang', 'value' => (clone $published)->count(), 'icon' => 'news', 'tone' => 'green',
                'delta' => Post::published()->where('published_at', '>=', $monthStart)->count(), 'deltaText' => 'bulan ini'],
            ['label' => 'Total dibaca', 'value' => (int) Post::published()->sum('views'), 'icon' => 'eye', 'tone' => 'gold',
                'delta' => null, 'deltaText' => 'semua berita'],
            ['label' => 'Prestasi', 'value' => Achievement::where('is_active', true)->count(), 'icon' => 'trophy', 'tone' => 'red',
                'delta' => Achievement::where('is_active', true)->where('year', $now->year)->count(), 'deltaText' => 'tahun '.$now->year],
            ['label' => 'Album galeri', 'value' => Album::where('is_published', true)->count(), 'icon' => 'image', 'tone' => 'sky',
                'delta' => null, 'deltaText' => Album::where('is_published', true)->withCount('photos')->get()->sum('photos_count').' foto'],
            ['label' => 'Agenda mendatang', 'value' => Event::where('is_active', true)->where('starts_at', '>=', $now)->count(), 'icon' => 'calendar', 'tone' => 'leaf',
                'delta' => null, 'deltaText' => 'terjadwal'],
            ['label' => 'Pengumuman aktif', 'value' => Announcement::current()->count(), 'icon' => 'alert', 'tone' => 'violet',
                'delta' => null, 'deltaText' => 'sedang tayang'],
        ];

        return Inertia::render('Admin/Dashboard', [
            'kpis' => $kpis,
            'monthly' => $this->monthly($now),
            'todos' => $this->todos(),
            'statuses' => [
                'Tayang' => Post::published()->count(),
                'Terjadwal' => Post::where('status', 'scheduled')->where('published_at', '>', $now)->count(),
                'Draf' => Post::where('status', 'draft')->count(),
            ],
            'levels' => Achievement::where('is_active', true)->get(['level'])
                ->countBy(fn ($a) => $a->level ? ucfirst($a->level) : 'Lainnya')->sortDesc()->all(),
            'categories' => Post::published()->with('category:id,name')->get(['id', 'category_id'])
                ->countBy(fn ($p) => $p->category?->name ?? 'Tanpa kategori')->sortDesc()->all(),
            'popular' => Post::published()->with('category:id,name')->orderByDesc('views')->limit(5)->get(['id', 'title', 'slug', 'category_id', 'views', 'published_at'])
                ->map(fn (Post $p) => [
                    'title' => $p->title,
                    'url' => route('posts.show', $p->slug, false),
                    'category' => $p->category?->name,
                    'date' => $p->published_at?->toDateString(),
                    'views' => $p->views,
                ]),
            'agenda' => Event::where('is_active', true)->where('starts_at', '>=', $now)->orderBy('starts_at')->limit(4)->get(['title', 'location', 'starts_at'])
                ->map(fn (Event $e) => ['title' => $e->title, 'location' => $e->location, 'date' => $e->starts_at->toIso8601String()]),
            'activities' => $this->activities(),
        ]);
    }

    /** Posts published per month and their reads, for the last twelve months including this one. */
    protected function monthly(Carbon $now): array
    {
        $from = $now->copy()->startOfMonth()->subMonths(11);
        $posts = Post::published()->where('published_at', '>=', $from)->get(['published_at', 'views'])
            ->groupBy(fn ($p) => $p->published_at->format('Y-m'));

        return collect(range(0, 11))->map(function ($i) use ($from, $now, $posts) {
            $m = $from->copy()->addMonths($i);
            $rows = $posts->get($m->format('Y-m'), collect());

            return [
                'label' => $m->translatedFormat('M'),
                'full' => $m->translatedFormat('F Y'),
                'count' => $rows->count(),
                'views' => (int) $rows->sum('views'),
                'current' => $m->isSameMonth($now),
            ];
        })->all();
    }

    /** Gaps an editor can act on today; red items block something visitors see. Links open the editor when the user may use it. */
    protected function todos(): array
    {
        $can = fn (string $perm) => (bool) auth()->user()?->can($perm);
        $todos = [];
        $placeholders = Page::where('is_published', true)->where('body', 'like', '%[placeholder%')->get(['id', 'title', 'slug']);
        foreach ($placeholders as $p) {
            $todos[] = ['text' => "Halaman \"{$p->title}\" masih berisi placeholder", 'red' => false,
                'href' => $can('pages.manage') ? route('admin.resource.edit', ['halaman', $p->id], false) : route('pages.show', $p->slug, false)];
        }
        if (($drafts = Post::where('status', 'draft')->count()) > 0) {
            $todos[] = ['text' => "{$drafts} berita masih draf", 'red' => false,
                'href' => $can('posts.manage') ? route('admin.posts.index', ['status' => 'draf'], false) : '/berita'];
        }
        if (Staff::where('is_active', true)->count() < 2) {
            $todos[] = ['text' => 'Direktori guru dan tenaga kependidikan belum diisi', 'red' => false,
                'href' => $can('content.manage') ? route('admin.resource.index', 'guru', false) : '/guru'];
        }
        if (! Event::where('is_active', true)->where('starts_at', '>=', now())->exists()) {
            $todos[] = ['text' => 'Belum ada agenda mendatang di kalender', 'red' => true,
                'href' => $can('content.manage') ? route('admin.resource.create', 'agenda', false) : '/'];
        }
        if ($can('settings.manage')) {
            foreach (['whatsapp' => 'Nomor WhatsApp humas', 'maps_url' => 'Tautan Google Maps'] as $key => $label) {
                if (! Settings::get($key)) {
                    $todos[] = ['text' => "{$label} belum diisi di Pengaturan", 'href' => route('admin.settings.index', [], false), 'red' => false];
                }
            }
        }

        return $todos;
    }

    /** Most recent content changes across modules. */
    protected function activities(): Collection
    {
        $can = fn (string $perm) => (bool) auth()->user()?->can($perm);
        $pick = fn ($model, string $module, string $icon, string $tone, callable $href) => $model::latest('updated_at')->limit(6)->get()
            ->map(fn ($m) => [
                'title' => $m->title,
                'verb' => $m->created_at?->eq($m->updated_at) ? 'Ditambahkan' : 'Diperbarui',
                'module' => $module, 'icon' => $icon, 'tone' => $tone,
                'href' => $href($m),
                'at' => $m->updated_at?->toIso8601String(),
            ]);

        return collect()
            ->merge($pick(Post::class, 'Berita', 'news', 'green', fn ($m) => $can('posts.manage') ? route('admin.posts.edit', $m->id, false) : route('posts.show', $m->slug, false)))
            ->merge($pick(Page::class, 'Halaman', 'file', 'sky', fn ($m) => $can('pages.manage') ? route('admin.resource.edit', ['halaman', $m->id], false) : route('pages.show', $m->slug, false)))
            ->merge($pick(Achievement::class, 'Prestasi', 'trophy', 'red', fn ($m) => $can('content.manage') ? route('admin.resource.edit', ['prestasi', $m->id], false) : '/berita?kategori=prestasi'))
            ->merge($pick(Album::class, 'Galeri', 'image', 'gold', fn ($m) => $can('gallery.manage') ? route('admin.albums.edit', $m->id, false) : '/galeri'))
            ->sortByDesc('at')->take(6)->values();
    }
}
