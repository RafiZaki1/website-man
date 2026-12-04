<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SiteController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::get('/berita', [PostController::class, 'index'])->name('posts.index');
Route::get('/berita/{post:slug}', [PostController::class, 'show'])->name('posts.show');
Route::redirect('/prestasi', '/berita?kategori=prestasi')->name('achievements');
// Site-wide search arrives in stage 5; until then the header search looks through news.
Route::get('/cari', fn (Request $r) => redirect()->route('posts.index', array_filter(['q' => $r->string('q')->limit(100)->toString()])))->name('search');

Route::get('/profil', [SiteController::class, 'profile'])->name('profile');
Route::get('/program', [SiteController::class, 'programs'])->name('programs');
Route::get('/galeri', [SiteController::class, 'gallery'])->name('gallery');
Route::get('/majalah', [SiteController::class, 'magazines'])->name('magazines');
Route::get('/perpustakaan', [SiteController::class, 'library'])->name('library');
Route::get('/guru', [SiteController::class, 'staff'])->name('staff');
Route::get('/alumni', [SiteController::class, 'alumni'])->name('alumni');
Route::get('/mahad', [SiteController::class, 'mahad'])->name('mahad');
Route::get('/halaman/{slug}', [SiteController::class, 'page_show'])->where('slug', '[a-z0-9-]+')->name('pages.show');

Route::middleware(['auth', 'role:admin|humas|guru'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', Admin\DashboardController::class)->name('dashboard');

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
