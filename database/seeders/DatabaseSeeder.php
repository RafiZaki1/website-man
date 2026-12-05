<?php

namespace Database\Seeders;

use App\Support\PostSlugs;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            AdminUserSeeder::class,
            SettingSeeder::class,
            MenuSeeder::class,
            ContentSeeder::class,
            PageSeeder::class,
            HomeSectionSeeder::class,
        ]);

        // The imported slugs were cut at 90 characters, often mid-word.
        PostSlugs::regenerate();
    }
}
