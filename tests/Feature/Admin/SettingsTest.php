<?php

use App\Models\Setting;
use App\Models\User;
use App\Support\Roles;
use App\Support\Settings;
use Database\Seeders\MenuSeeder;
use Database\Seeders\RoleSeeder;
use Database\Seeders\SettingSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed([RoleSeeder::class, SettingSeeder::class, MenuSeeder::class]);
    Settings::flush();
});

function userWithRole(string $role): User
{
    return tap(User::factory()->create())->assignRole($role);
}

function settingsPayload(array $overrides = []): array
{
    $values = Setting::where('type', '!=', 'image')->pluck('value', 'key')->map(fn ($v) => $v ?? '')->all();

    return ['settings' => array_merge($values, $overrides)];
}

it('redirects guests to login', function () {
    $this->get('/admin/pengaturan')->assertRedirect('/login');
});

it('forbids humas and guru from settings', function (string $role) {
    $this->actingAs(userWithRole($role))->get('/admin/pengaturan')->assertForbidden();
    $this->actingAs(userWithRole($role))->post('/admin/pengaturan', settingsPayload())->assertForbidden();
})->with([Roles::HUMAS, Roles::GURU]);

it('forbids users without any role from the admin panel', function () {
    $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
});

it('shows grouped settings to admin', function () {
    $this->actingAs(userWithRole(Roles::ADMIN))
        ->get('/admin/pengaturan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Settings/Index')
            ->where('groups.0.key', 'identitas')
            ->has('palette.d'));
});

it('saves settings and clears the cache', function () {
    expect(Settings::get('site_name'))->toBe('MAN 2 Mojokerto');

    $this->actingAs(userWithRole(Roles::ADMIN))
        ->post('/admin/pengaturan', settingsPayload(['site_name' => 'Nama Baru', 'theme_primary' => '#1A4D80']))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(Settings::get('site_name'))->toBe('Nama Baru')
        ->and(Settings::get('theme_primary'))->toBe('#1a4d80');

    $this->get('/')->assertSee('--p:#1a4d80', false)
        ->assertInertia(fn (Assert $page) => $page->where('site.site_name', 'Nama Baru'));
});

it('rejects invalid colours and low-contrast palettes', function () {
    $admin = userWithRole(Roles::ADMIN);

    $this->actingAs($admin)
        ->post('/admin/pengaturan', settingsPayload(['theme_primary' => 'merah']))
        ->assertSessionHasErrors('settings.theme_primary');

    // Pale primary: white text on it fails 4.5:1.
    $this->actingAs($admin)
        ->post('/admin/pengaturan', settingsPayload(['theme_primary' => '#9FE0D0']))
        ->assertSessionHasErrors('settings.theme_primary');

    expect(Settings::get('theme_primary'))->toBe('#0B5D4B');
});

it('rejects non-http urls', function () {
    $this->actingAs(userWithRole(Roles::ADMIN))
        ->post('/admin/pengaturan', settingsPayload(['header_cta_url' => 'javascript:alert(1)']))
        ->assertSessionHasErrors('settings.header_cta_url');
});

it('converts an uploaded logo to webp and can remove it', function () {
    Storage::fake('public');
    $admin = userWithRole(Roles::ADMIN);

    $this->actingAs($admin)->post('/admin/pengaturan', settingsPayload() + [
        'files' => ['logo' => UploadedFile::fake()->image('logo.png', 400, 400)],
    ])->assertSessionHasNoErrors();

    $path = Setting::where('key', 'logo')->value('value');
    expect($path)->toEndWith('.webp');
    Storage::disk('public')->assertExists($path);

    $this->actingAs($admin)->post('/admin/pengaturan', settingsPayload() + ['remove' => ['logo' => true]]);

    expect(Setting::where('key', 'logo')->value('value'))->toBeNull();
    Storage::disk('public')->assertMissing($path);
});

it('rejects disallowed upload types', function () {
    Storage::fake('public');

    $this->actingAs(userWithRole(Roles::ADMIN))->post('/admin/pengaturan', settingsPayload() + [
        'files' => ['logo' => UploadedFile::fake()->create('logo.php', 10, 'text/x-php')],
    ])->assertSessionHasErrors('files.logo');
});
