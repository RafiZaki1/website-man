<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Setting;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                ['label' => 'Pengguna', 'value' => User::count()],
                ['label' => 'Item menu', 'value' => Menu::count()],
                ['label' => 'Pengaturan', 'value' => Setting::count()],
            ],
        ]);
    }
}
