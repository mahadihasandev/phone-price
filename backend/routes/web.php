<?php

declare(strict_types=1);

use App\Http\Controllers\Web\Admin\AnalyticsController;
use App\Http\Controllers\Web\Admin\BrandController;
use App\Http\Controllers\Web\Admin\DashboardController;
use App\Http\Controllers\Web\Admin\PhoneController;
use App\Http\Controllers\Web\Admin\SecurityController;
use App\Http\Controllers\Web\Admin\ShopController;
use App\Http\Controllers\Web\Auth\LoginController;
use App\Http\Controllers\Web\Storefront\PhonePreviewController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Route;

Route::get('/', static fn (): RedirectResponse => auth()->check()
    ? redirect()->route('admin.dashboard')
    : redirect()->route('admin.login'));

Route::middleware(['auth', 'admin'])->group(function (): void {
    Route::get('/phones', [PhonePreviewController::class, 'index'])->name('storefront.index');
    Route::get('/phones/catalog', [PhonePreviewController::class, 'index'])->name('storefront.phones.index');
    Route::get('/phones/{slug}', [PhonePreviewController::class, 'show'])->name('storefront.phones.show');
});

Route::prefix('admin')->name('admin.')->group(function (): void {
    Route::middleware('guest')->group(function (): void {
        Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
        Route::post('/login', [LoginController::class, 'login'])
            ->middleware('throttle:login')
            ->name('login.submit');
    });

    Route::middleware(['auth', 'admin'])->group(function (): void {
        Route::post('/logout', [LoginController::class, 'logout'])->name('logout');
        Route::get('/', DashboardController::class)->name('dashboard');
        Route::get('/dashboard', DashboardController::class)->name('dashboard.home');

        Route::resource('phones', PhoneController::class);

        Route::get('/shops', [ShopController::class, 'index'])->name('shops.index');
        Route::post('/shops', [ShopController::class, 'store'])->name('shops.store');
        Route::put('/shops/{shop}', [ShopController::class, 'update'])->name('shops.update');
        Route::delete('/shops/{shop}', [ShopController::class, 'destroy'])->name('shops.destroy');

        Route::get('/brands', [BrandController::class, 'index'])->name('brands.index');
        Route::post('/brands', [BrandController::class, 'store'])->name('brands.store');
        Route::put('/brands/{brand}', [BrandController::class, 'update'])->name('brands.update');
        Route::delete('/brands/{brand}', [BrandController::class, 'destroy'])->name('brands.destroy');

        Route::get('/analytics', AnalyticsController::class)->name('analytics');

        Route::get('/security', [SecurityController::class, 'show'])->name('security');
        Route::get('/users/{user:uuid}/edit', [SecurityController::class, 'editUser'])->name('users.edit');
        Route::put('/security/password', [SecurityController::class, 'updatePassword'])->name('security.password');
    });
});
