<?php

declare(strict_types=1);

namespace App\Observers;

use App\Actions\Phone\GetPublishedBrandsAction;
use App\Models\Phone;
use Illuminate\Support\Facades\Cache;

final class PhoneObserver
{
    public const CACHE_KEY_DASHBOARD = 'analytics.dashboard_stats';

    public const CACHE_KEY_BRANDS = 'phones.distinct_brands';

    public const CACHE_KEY_CATALOG_VERSION = 'phones.catalog_version';

    public static function catalogCacheVersion(): int
    {
        return (int) Cache::get(self::CACHE_KEY_CATALOG_VERSION, 1);
    }

    public static function bumpCatalogCacheVersion(): void
    {
        Cache::put(
            self::CACHE_KEY_CATALOG_VERSION,
            self::catalogCacheVersion() + 1,
            now()->addDays(7),
        );
    }

    public function created(Phone $phone): void
    {
        $this->invalidateCaches();
    }

    public function updated(Phone $phone): void
    {
        $this->invalidateCaches();
    }

    public function deleted(Phone $phone): void
    {
        $this->invalidateCaches();
    }

    private function invalidateCaches(): void
    {
        Cache::forget(self::CACHE_KEY_DASHBOARD);
        Cache::forget(self::CACHE_KEY_BRANDS);
        Cache::forget(GetPublishedBrandsAction::CACHE_KEY);
        self::bumpCatalogCacheVersion();
    }
}
