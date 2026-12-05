<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Album;
use App\Models\Photo;
use App\Services\ImageService;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Gallery albums and their photos. Photos are uploaded in batches onto an existing album.
 */
class AlbumController extends Controller
{
    public function __construct(private ImageService $images) {}

    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));

        return Inertia::render('Admin/Albums/Index', [
            'albums' => Album::withCount('photos')
                ->when($q !== '', fn ($w) => $w->where('title', 'like', '%'.addcslashes($q, '%_\\').'%'))
                ->latest('date')->latest('id')->paginate(18)->withQueryString()
                ->through(fn (Album $a) => [
                    'id' => $a->id,
                    'title' => $a->title,
                    'date' => $a->date?->toDateString(),
                    'cover' => Media::url($a->cover),
                    'photos_count' => $a->photos_count,
                    'is_published' => $a->is_published,
                    'is_mahad' => $a->is_mahad,
                ]),
            'q' => $q,
        ]);
    }

    public function create(): Response
    {
        return $this->form(new Album(['is_published' => true, 'date' => now()]));
    }

    public function store(Request $request): RedirectResponse
    {
        $album = Album::create($this->validated($request));

        return redirect()->route('admin.albums.edit', $album)->with('success', 'Album dibuat. Sekarang unggah foto-fotonya.');
    }

    public function edit(Album $album): Response
    {
        return $this->form($album);
    }

    public function update(Request $request, Album $album): RedirectResponse
    {
        $album->update($this->validated($request, $album));

        return back()->with('success', 'Album disimpan.');
    }

    public function destroy(Album $album): RedirectResponse
    {
        foreach ($album->photos as $photo) {
            $this->images->delete($photo->path);
        }
        if ($album->cover && ! $album->photos->contains('path', $album->cover)) {
            $this->images->delete($album->cover);
        }
        $album->delete();

        return redirect()->route('admin.albums.index')->with('success', 'Album beserta fotonya dihapus.');
    }

    public function upload(Request $request, Album $album): RedirectResponse
    {
        $request->validate([
            'files' => ['required', 'array', 'max:20'],
            'files.*' => ['file', 'mimes:jpg,jpeg,png,webp', 'max:8192'],
        ], ['files.max' => 'Maksimal 20 foto sekali unggah.']);

        $sort = (int) $album->photos()->max('sort');
        foreach ($request->file('files') as $file) {
            $path = $this->images->store($file, 'gallery/'.$album->id, 1920);
            [$w, $h] = $this->images->size($path);
            $album->photos()->create(['path' => $path, 'width' => $w, 'height' => $h, 'sort' => ++$sort]);
        }
        // An album without a cover takes its first photo.
        if (! $album->cover) {
            $album->update(['cover' => $album->photos()->orderBy('sort')->value('path')]);
        }

        return back()->with('success', count($request->file('files')).' foto ditambahkan.');
    }

    /** Saves captions and order for every photo in one go. */
    public function photos(Request $request, Album $album): RedirectResponse
    {
        $data = $request->validate([
            'photos' => ['array'],
            'photos.*.id' => ['required', 'integer'],
            'photos.*.caption' => ['nullable', 'string', 'max:255'],
        ]);

        DB::transaction(function () use ($album, $data) {
            foreach (array_values($data['photos'] ?? []) as $i => $row) {
                $album->photos()->whereKey($row['id'])->update(['caption' => $row['caption'] ?? null, 'sort' => $i + 1]);
            }
        });
        $album->touch();

        return back()->with('success', 'Keterangan dan urutan foto disimpan.');
    }

    public function cover(Album $album, Photo $photo): RedirectResponse
    {
        abort_unless($photo->album_id === $album->id, 404);
        $album->update(['cover' => $photo->path]);

        return back()->with('success', 'Sampul album diganti.');
    }

    public function destroyPhoto(Album $album, Photo $photo): RedirectResponse
    {
        abort_unless($photo->album_id === $album->id, 404);
        $this->images->delete($photo->path);
        $photo->delete();
        if ($album->cover === $photo->path) {
            $album->update(['cover' => $album->photos()->orderBy('sort')->value('path')]);
        }

        return back()->with('success', 'Foto dihapus.');
    }

    protected function form(Album $album): Response
    {
        return Inertia::render('Admin/Albums/Form', [
            'album' => [
                'id' => $album->id,
                'title' => $album->title ?? '',
                'slug' => $album->slug ?? '',
                'description' => $album->description ?? '',
                'date' => $album->date?->toDateString() ?? '',
                'is_published' => (bool) $album->is_published,
                'is_mahad' => (bool) $album->is_mahad,
                'cover' => $album->cover,
            ],
            'photos' => $album->exists ? $album->photos()->orderBy('sort')->get()->map(fn (Photo $p) => [
                'id' => $p->id,
                'path' => $p->path,
                'src' => Media::url($p->path),
                'caption' => $p->caption ?? '',
            ]) : [],
        ]);
    }

    protected function validated(Request $request, ?Album $album = null): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii'],
            'description' => ['nullable', 'string', 'max:2000'],
            'date' => ['nullable', 'date'],
            'is_published' => ['boolean'],
            'is_mahad' => ['boolean'],
        ]);

        $base = Str::limit(Str::slug($data['slug'] ?: $data['title']) ?: Str::random(8), 110, '');
        $slug = $base;
        for ($i = 2; Album::where('slug', $slug)->when($album, fn ($q) => $q->whereKeyNot($album->id))->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return [...$data, 'slug' => $slug, 'is_published' => $request->boolean('is_published'), 'is_mahad' => $request->boolean('is_mahad')];
    }
}
