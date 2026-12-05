@php
    $site = \App\Support\Settings::class;
    $favicon = $site::url($site::get('favicon'));
@endphp
<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="{{ \App\Support\Theme::fromSettings()['p'] }}">

        @inertiaHead
        {{-- Server rendering (SSR) puts the page's own title, description, canonical, Open Graph and JSON-LD above;
             these are only the fallback when it is not running. --}}
        @if (empty($__inertiaSsrResponse))
            <title inertia>{{ $site::get('site_name', config('app.name')) }}</title>
            <meta name="description" content="{{ $site::get('meta_description') }}" inertia="description">
            @unless (config('site.indexable'))
                <meta name="robots" content="noindex, nofollow" inertia="robots">
            @endunless
        @endif

        {{-- An uploaded favicon wins; otherwise the icons generated from the madrasah logo. The version query busts stale browser caches. --}}
        @if ($favicon)
            <link rel="icon" href="{{ $favicon }}">
        @else
            <link rel="icon" href="/favicon.ico?v={{ @filemtime(public_path('favicon.ico')) }}" sizes="16x16 32x32 48x48">
            <link rel="icon" type="image/png" href="/favicon-32.png?v={{ @filemtime(public_path('favicon-32.png')) }}" sizes="32x32">
        @endif
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v={{ @filemtime(public_path('apple-touch-icon.png')) }}">

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])

        {{-- After the bundled CSS so database colours override the fallback palette in app.css. --}}
        <style>:root{ {{ \App\Support\Theme::css() }} }</style>
    </head>
    <body class="font-sans">
        @inertia
    </body>
</html>
