<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\SiteController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/robots.txt', [SeoController::class, 'robots']);
Route::get('/sitemap.xml', [SeoController::class, 'sitemap']);

Route::get('/berita', [PostController::class, 'index'])->name('posts.index');
Route::get('/berita/{post:slug}', [PostController::class, 'show'])->name('posts.show');
Route::get('/prestasi', [SiteController::class, 'achievements'])->name('achievements');
// Site-wide search arrives in stage 5; until then the header search looks through news.
Route::get('/cari', fn (Request $r) => redirect()->route('posts.index', array_filter(['q' => $r->string('q')->limit(100)->toString()])))->name('search');

Route::get('/profil', [SiteController::class, 'profile'])->name('profile');
Route::get('/program', [SiteController::class, 'programs'])->name('programs');
Route::get('/program/{slug}', [SiteController::class, 'program'])->where('slug', '[a-z0-9-]+')->name('programs.show');
Route::get('/galeri', [SiteController::class, 'gallery'])->name('gallery');
Route::get('/majalah', [SiteController::class, 'magazines'])->name('magazines');
Route::get('/perpustakaan', [SiteController::class, 'library'])->name('library');
// The staff directory was taken down; old links land on the profile page instead of a 404.
Route::permanentRedirect('/guru', '/profil');
Route::get('/alumni', [SiteController::class, 'alumni'])->name('alumni');
Route::get('/mahad', [SiteController::class, 'mahad'])->name('mahad');
Route::get('/halaman/{slug}', [SiteController::class, 'page_show'])->where('slug', '[a-z0-9-]+')->name('pages.show');

Route::middleware(['auth', 'role:admin|humas|guru'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', Admin\DashboardController::class)->name('dashboard');

        Route::middleware('permission:posts.manage')->group(function () {
            Route::resource('berita', Admin\PostController::class)->except('show')->parameters(['berita' => 'post'])->names('posts');
        });

        Route::middleware('permission:gallery.manage')->group(function () {
            Route::resource('galeri', Admin\AlbumController::class)->except('show')->parameters(['galeri' => 'album'])->names('albums');
            Route::post('galeri/{album}/foto', [Admin\AlbumController::class, 'upload'])->name('albums.upload');
            Route::put('galeri/{album}/foto', [Admin\AlbumController::class, 'photos'])->name('albums.photos');
            Route::put('galeri/{album}/foto/{photo}/sampul', [Admin\AlbumController::class, 'cover'])->name('albums.cover');
            Route::delete('galeri/{album}/foto/{photo}', [Admin\AlbumController::class, 'destroyPhoto'])->name('albums.photos.destroy');
        });

        Route::post('unggah-gambar', Admin\EditorImageController::class)->middleware('throttle:30,1')->name('editor.image');

        // Generic modules from App\Admin\Resources; each checks its own permission.
        Route::prefix('kelola/{resource}')->where(['resource' => '[a-z-]+', 'id' => '[0-9]+'])->name('resource.')->group(function () {
            Route::get('/', [Admin\ResourceController::class, 'index'])->name('index');
            Route::get('baru', [Admin\ResourceController::class, 'create'])->name('create');
            Route::post('/', [Admin\ResourceController::class, 'store'])->name('store');
            Route::get('{id}/ubah', [Admin\ResourceController::class, 'edit'])->name('edit');
            Route::put('{id}', [Admin\ResourceController::class, 'update'])->name('update');
            Route::delete('{id}', [Admin\ResourceController::class, 'destroy'])->name('destroy');
        });

        Route::middleware('permission:settings.manage')->group(function () {
            Route::get('pengaturan', [Admin\SettingController::class, 'index'])->name('settings.index');
            Route::post('pengaturan', [Admin\SettingController::class, 'update'])->name('settings.update');
        });
    });

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
