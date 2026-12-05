<?php

namespace App\Http\Middleware;

use App\Models\Menu;
use App\Admin\AdminNav;
use App\Support\Settings;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'email_verified_at' => $user->email_verified_at,
                    'roles' => $user->getRoleNames(),
                    'permissions' => $user->getAllPermissions()->pluck('name'),
                ] : null,
            ],
            'site' => fn () => Settings::public(),
            // Absolute addresses for canonical links and link previews, and whether search engines may index.
            'seo' => fn () => [
                'url' => config('site.url'),
                // A filtered news list is its own page; any other query string (tracking, search) is not.
                'path' => $request->getPathInfo().(($request->is('berita') && ($q = http_build_query(array_filter($request->only(['kategori', 'tahun', 'page']))))) ? "?{$q}" : ''),
                'indexable' => (bool) config('site.indexable'),
            ],
            'menus' => fn () => $request->routeIs('admin.*') || $request->routeIs('profile.*') ? [] : Menu::tree(),
            'adminNav' => fn () => $user && ($request->routeIs('admin.*') || $request->routeIs('profile.*')) ? AdminNav::for($user) : [],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
