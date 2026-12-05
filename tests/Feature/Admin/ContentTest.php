<?php

use App\Models\Album;
use App\Models\Category;
use App\Models\Event;
use App\Models\Page;
use App\Models\Post;
use App\Models\User;
use App\Support\Roles;
use Database\Seeders\RoleSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, SettingSeeder::class]);
    Storage::fake('public');
});

function editor(string $role = Roles::ADMIN): User
{
    return tap(User::factory()->create())->assignRole($role);
}

function postPayload(array $overrides = []): array
{
    return array_merge([
        'title' => 'Siswa MAN 2 Raih Medali Emas',
        'slug' => '',
        'category_id' => '',
        'excerpt' => '',
        'body' => '<p>Isi berita.</p>',
        'status' => 'published',
        'published_at' => '',
        'is_featured' => '0',
    ], $overrides);
}

it('shows only the modules a role may manage in the sidebar', function () {
    $nav = fn (string $role) => collect($this->actingAs(editor($role))->get('/admin')->viewData('page')['props']['adminNav'])
        ->flatMap(fn ($g) => collect($g['items'])->pluck('label'));

    expect($nav(Roles::ADMIN))->toContain('Berita', 'Prestasi', 'Halaman', 'Menu navigasi', 'Pengaturan Madrasah');
    expect($nav(Roles::HUMAS))->toContain('Berita', 'Pengumuman', 'Galeri', 'Majalah')
        ->not->toContain('Prestasi', 'Halaman', 'Pengaturan Madrasah', 'Menu navigasi');
});

it('creates a published post with a unique slug, sanitized body, excerpt and cover', function () {
    Post::create(['title' => 'Lama', 'slug' => 'siswa-man-2-raih-medali-emas', 'body' => '<p>x</p>', 'status' => 'published', 'published_at' => now()]);
    $cat = Category::create(['name' => 'Prestasi', 'slug' => 'prestasi']);

    $this->actingAs($user = editor(Roles::HUMAS))
        ->post('/admin/berita', postPayload([
            'category_id' => $cat->id,
            'body' => '<h2>Juara</h2><p>Tim debat <strong>menang</strong>.</p><script>alert(1)</script><iframe src="https://evil.test"></iframe>',
            'image_file' => UploadedFile::fake()->image('cover.jpg', 1200, 800),
        ]))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $post = Post::latest('id')->first();
    expect($post->slug)->toBe('siswa-man-2-raih-medali-emas-2')
        ->and($post->body)->toContain('<h2>Juara</h2>')->not->toContain('<script')->not->toContain('<iframe')
        ->and($post->excerpt)->toBe('Juara Tim debat menang.')
        ->and($post->user_id)->toBe($user->id)
        ->and($post->published_at)->not->toBeNull()
        ->and($post->image)->toEndWith('.webp')
        ->and([$post->image_width, $post->image_height])->toBe([1200, 800]);
    Storage::disk('public')->assertExists($post->image);
    $this->get('/berita/'.$post->slug)->assertOk();
});

it('keeps a scheduled post off the site until its time', function () {
    $this->actingAs(editor())->post('/admin/berita', postPayload(['status' => 'scheduled', 'published_at' => now()->addDay()->format('Y-m-d\TH:i')]))
        ->assertSessionHasNoErrors();
    $post = Post::latest('id')->first();

    $this->get('/berita/'.$post->slug)->assertNotFound();
    $this->travel(2)->days();
    $this->get('/berita/'.$post->slug)->assertOk();
});

it('requires a date for scheduled posts and rejects non-image covers', function () {
    $this->actingAs(editor())->post('/admin/berita', postPayload([
        'status' => 'scheduled',
        'image_file' => UploadedFile::fake()->create('virus.php', 10, 'text/x-php'),
    ]))->assertSessionHasErrors(['published_at', 'image_file']);
});

it('keeps a single featured post', function () {
    $old = Post::create(['title' => 'Lama', 'slug' => 'lama', 'body' => '<p>x</p>', 'status' => 'published', 'published_at' => now(), 'is_featured' => true]);
    $this->actingAs(editor())->post('/admin/berita', postPayload(['is_featured' => '1']))->assertSessionHasNoErrors();

    expect($old->fresh()->is_featured)->toBeFalse()->and(Post::where('is_featured', true)->count())->toBe(1);
});

it('updates and deletes a post and its cover', function () {
    $this->actingAs(editor())->post('/admin/berita', postPayload(['image_file' => UploadedFile::fake()->image('a.jpg')]));
    $post = Post::latest('id')->first();
    $image = $post->image;

    $this->put("/admin/berita/{$post->id}", postPayload(['title' => 'Judul baru', 'slug' => $post->slug, 'status' => 'draft']))->assertSessionHasNoErrors();
    expect($post->fresh())->title->toBe('Judul baru')->status->toBe('draft');
    $this->get('/berita/'.$post->slug)->assertNotFound();

    $this->delete("/admin/berita/{$post->id}")->assertRedirect('/admin/berita');
    expect(Post::find($post->id))->toBeNull();
    Storage::disk('public')->assertMissing($image);
});

it('forbids guru from posts and humas from content modules', function () {
    $this->actingAs(editor(Roles::GURU))->get('/admin/berita')->assertForbidden();
    $this->actingAs(editor(Roles::HUMAS))->get('/admin/kelola/prestasi')->assertForbidden();
    $this->actingAs(editor(Roles::HUMAS))->post('/admin/kelola/halaman', ['title' => 'x'])->assertForbidden();
    $this->actingAs(editor())->get('/admin/kelola/tidak-ada')->assertNotFound();
});

it('runs the generic list, create, update and delete for agenda', function () {
    $admin = editor();
    $this->actingAs($admin)->get('/admin/kelola/agenda/baru')->assertInertia(fn (Assert $p) => $p->component('Admin/Resource/Form')->where('def.key', 'agenda'));

    $this->post('/admin/kelola/agenda', ['title' => 'Rapat wali murid', 'starts_at' => '2027-01-10T08:00', 'ends_at' => '', 'all_day' => '0', 'location' => 'Aula', 'description' => '', 'is_active' => '1'])
        ->assertRedirect('/admin/kelola/agenda')->assertSessionHasNoErrors();
    $event = Event::firstWhere('title', 'Rapat wali murid');
    expect($event->starts_at->format('Y-m-d H:i'))->toBe('2027-01-10 08:00')->and($event->is_active)->toBeTrue();

    $this->get('/admin/kelola/agenda?q=wali')->assertInertia(fn (Assert $p) => $p->component('Admin/Resource/Index')->where('items.total', 1));

    $this->put("/admin/kelola/agenda/{$event->id}", ['title' => 'Rapat wali murid', 'starts_at' => '2027-01-10T08:00', 'ends_at' => '2027-01-09T08:00', 'all_day' => '0', 'is_active' => '0'])
        ->assertSessionHasErrors('ends_at');

    $this->delete("/admin/kelola/agenda/{$event->id}")->assertRedirect('/admin/kelola/agenda');
    expect(Event::count())->toBe(0);
});

it('sanitizes page html and slugs it from the title', function () {
    $this->actingAs(editor())->post('/admin/kelola/halaman', [
        'title' => 'Tata Tertib Siswa', 'slug' => '', 'summary' => '', 'meta_description' => '', 'is_published' => '1',
        'body' => '<h2>Pasal 1</h2><p onclick="steal()">Hadir tepat waktu.</p><script>x</script>',
    ])->assertSessionHasNoErrors();

    $page = Page::firstWhere('slug', 'tata-tertib-siswa');
    expect($page->body)->toContain('<h2>Pasal 1</h2>')->not->toContain('onclick')->not->toContain('<script');
    $this->get('/halaman/tata-tertib-siswa')->assertOk()->assertSee('Hadir tepat waktu.');
});

it('rejects unsafe link schemes in menu and service urls', function () {
    $this->actingAs(editor())->post('/admin/kelola/menu', ['label' => 'X', 'location' => 'header', 'parent_id' => '', 'url' => 'javascript:alert(1)', 'new_tab' => '0', 'is_active' => '1', 'sort' => '0'])
        ->assertSessionHasErrors('url');
});

it('uploads photos to an album, sets a cover and deletes photos', function () {
    $this->actingAs(editor(Roles::HUMAS))->post('/admin/galeri', ['title' => 'Class Meeting 2026', 'slug' => '', 'description' => '', 'date' => '2026-12-01', 'is_published' => '1', 'is_mahad' => '0'])
        ->assertSessionHasNoErrors();
    $album = Album::firstWhere('slug', 'class-meeting-2026');

    $this->post("/admin/galeri/{$album->id}/foto", ['files' => [UploadedFile::fake()->image('1.jpg', 800, 600), UploadedFile::fake()->image('2.jpg', 600, 800)]])
        ->assertSessionHasNoErrors();
    [$first, $second] = $album->photos()->orderBy('sort')->get();
    expect($album->fresh()->cover)->toBe($first->path)->and($second->height)->toBe(800);

    $this->put("/admin/galeri/{$album->id}/foto/{$second->id}/sampul")->assertSessionHasNoErrors();
    expect($album->fresh()->cover)->toBe($second->path);

    $this->put("/admin/galeri/{$album->id}/foto", ['photos' => [['id' => $second->id, 'caption' => 'Lomba tarik tambang'], ['id' => $first->id, 'caption' => '']]]);
    expect($second->fresh())->sort->toBe(1)->caption->toBe('Lomba tarik tambang');

    $this->delete("/admin/galeri/{$album->id}/foto/{$second->id}");
    expect($album->fresh()->cover)->toBe($first->path);
    Storage::disk('public')->assertMissing($second->path);

    $this->post("/admin/galeri/{$album->id}/foto", ['files' => [UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')]])->assertSessionHasErrors('files.0');
});

it('stores editor images for post and page editors only', function () {
    $this->actingAs(editor(Roles::HUMAS))->post('/admin/unggah-gambar', ['image' => UploadedFile::fake()->image('x.png')])
        ->assertOk()->assertJsonPath('url', fn ($u) => str_starts_with($u, '/storage/editor/'));
    $this->actingAs(editor(Roles::GURU))->post('/admin/unggah-gambar', ['image' => UploadedFile::fake()->image('x.png')])->assertForbidden();
});
