<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RobotsHeader;
use App\Models\Menu;
use App\Models\Redirect;
use App\Support\Settings;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(RobotsHeader::class);
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'permission' => PermissionMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Branded error pages for visitors. In debug mode a 500 keeps Laravel's stack trace.
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            // Addresses that moved (shortened slugs, merged pages) answer with a permanent redirect.
            if ($status === 404 && $request->isMethod('GET') && ($to = Redirect::target($request->getPathInfo()))) {
                $query = $request->getQueryString();

                return redirect($to.($query ? "?{$query}" : ''), 301);
            }

            $branded = in_array($status, [403, 404, 419, 429, 503], true) || ($status >= 500 && ! config('app.debug'));
            if (! $branded || $request->expectsJson() || $request->is('admin/*')) {
                return $response;
            }

            // A 404 for an unknown URL never reaches the web middleware, so the shared props are passed here.
            return Inertia::render('Error', [
                'status' => $status,
                'auth' => ['user' => null],
                'site' => Settings::public(),
                'menus' => Menu::tree(),
                'flash' => [],
                // Error pages are never indexed and have no canonical address.
                'seo' => ['url' => config('site.url'), 'path' => null, 'indexable' => false],
            ])->toResponse($request)->setStatusCode($status);
        });
    })->create();
