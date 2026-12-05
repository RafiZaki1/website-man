<?php

use App\Models\Post;
use App\Support\PublicCache;
use App\Support\Settings;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->seed();
    Settings::flush();
    PublicCache::flush();
    $this->out = 'storage/framework/testing/static-export';
});

afterEach(fn () => File::deleteDirectory(base_path($this->out)));

it('exports the public site as html that works on any domain and leaves the data untouched', function () {
    if (! File::exists(public_path('build/manifest.json'))) {
        $this->markTestSkipped('Front end not built.');
    }
    $views = Post::sum('views');

    $this->artisan('site:export', ['--out' => $this->out])->assertSuccessful();

    $dir = base_path($this->out);
    $post = Post::published()->first();
    foreach (['index.html', 'profil.html', '404.html', 'halaman/sejarah.html', "_s/post/{$post->slug}.html", '_s/berita/k-all--t-all--p-1.html', 'cari.json'] as $file) {
        expect(File::exists("{$dir}/{$file}"))->toBeTrue("{$file} hilang");
    }
    expect(File::get("{$dir}/index.html"))->not->toContain('static-export.invalid')->toContain('data-page');
    expect(json_decode(File::get("{$dir}/cari.json"), true))->toHaveCount(Post::published()->count());
    expect(Post::sum('views'))->toBe($views);
});
