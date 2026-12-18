<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // MariaDB safe indexed VARCHAR default length (utf8mb4).
        Schema::defaultStringLength(191);

        // Enforce zero N+1 lazy loading and strict model attribute safety outside production.
        $isNonProduction = ! $this->app->isProduction();
        Model::preventLazyLoading($isNonProduction);
        Model::preventSilentlyDiscardingAttributes($isNonProduction);
        Model::preventAccessingMissingAttributes($isNonProduction);

        // Protect production databases from destructive Artisan commands and enforce HTTPS.
        DB::prohibitDestructiveCommands($this->app->isProduction());
        if ($this->app->isProduction()) {
            URL::forceScheme('https');
        }

        // Centralized Rate Limiters for authentication and API routes.
        RateLimiter::for('login', static function (Request $request): Limit {
            $email = strtolower(trim((string) $request->input('email', '')));

            return Limit::perMinute(5)->by($email.'|'.($request->ip() ?? '127.0.0.1'));
        });

        RateLimiter::for('api', static function (Request $request): Limit {
            return Limit::perMinute(60)->by(
                (string) ($request->user()?->uuid ?? $request->ip() ?? '127.0.0.1'),
            );
        });

        Paginator::defaultView('vendor.pagination.clean');
    }
}
