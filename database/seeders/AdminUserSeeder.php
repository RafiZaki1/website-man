<?php

namespace Database\Seeders;

use App\Models\User;
use App\Support\Roles;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Credentials come from .env (ADMIN_EMAIL / ADMIN_PASSWORD). Change the password after first login.
     */
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@example.com')],
            [
                'name' => env('ADMIN_NAME', 'Administrator'),
                'password' => env('ADMIN_PASSWORD', 'password'),
                'email_verified_at' => now(),
            ],
        );

        $user->assignRole(Roles::ADMIN);
    }
}
