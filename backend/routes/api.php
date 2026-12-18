<?php

declare(strict_types=1);

use App\Http\Controllers\Api\V1\BrandController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\PhoneController as ApiPhoneController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:api')->group(function (): void {
    Route::get('/health', HealthController::class)->name('api.health');

    Route::prefix('v1')->name('api.v1.')->group(function (): void {
        Route::get('/health', HealthController::class)->name('health');
        Route::get('/brands', [BrandController::class, 'index'])->name('brands.index');
        Route::get('/phones', [ApiPhoneController::class, 'index'])->name('phones.index');
        Route::get('/phones/{slug}', [ApiPhoneController::class, 'show'])->name('phones.show');
    });
});
