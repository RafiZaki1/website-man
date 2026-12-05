<?php

use App\Models\Post;
use App\Models\Redirect;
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

afterEach(function () {
    File::deleteDirectory(base_path($this->out));
    File::delete(base_path("{$this->out}-vercel.json"));
});

it('exports the public site as html that works on any domain and leaves the data untouched', function () {
    if (! File::exists(public_path('build/manifest.json'))) {
        $this->markTestSkipped('Front end not built.');
    }
    $views = Post::sum('views');

    $this->artisan('site:export', ['--out' => $this->out, '--config' => "{$this->out}-vercel.json"])->assertSuccessful();

    $dir = base_path($this->out);
    $post = Post::published()->first();
    foreach (['index.html', 'prestasi.html', 'profil.html', '404.html', 'halaman/sejarah.html', "_s/post/{$post->slug}.html", '_s/berita/k-all--t-all--p-1.html', 'cari.json'] as $file) {
        expect(File::exists("{$dir}/{$file}"))->toBeTrue("{$file} hilang");
    }
    expect(File::get("{$dir}/index.html"))->not->toContain('static-export.invalid')->toContain('data-page');
    expect(json_decode(File::get("{$dir}/cari.json"), true))->toHaveCount(Post::published()->count());
    expect(Post::sum('views'))->toBe($views);

    // With cleanUrls Vercel serves pages only without .html, so no destination may carry it.
    $config = json_decode(File::get(base_path("{$this->out}-vercel.json")), true);
    expect($config['cleanUrls'])->toBeTrue()
        ->and(collect($config['rewrites'])->pluck('destination')->filter(fn ($d) => str_ends_with($d, '.html')))->toBeEmpty()
        ->and(collect($config['rewrites'])->pluck('destination')->every(fn ($d) => str_contains($d, ':') || File::exists("{$dir}{$d}.html")))->toBeTrue()
        ->and(collect($config['redirects'])->firstWhere('source', Redirect::first()->from_path))->toMatchArray(['statusCode' => 301]);
});
