<?php

declare(strict_types=1);

namespace App\Observers;

use App\Models\Shop;
use Illuminate\Support\Facades\Cache;

final class ShopObserver
{
    public const CACHE_KEY_ACTIVE_SHOPS = 'shops.active_list';

    public function created(Shop $shop): void
    {
        $this->invalidateCaches();
    }

    public function updated(Shop $shop): void
    {
        $this->invalidateCaches();
    }

    public function deleted(Shop $shop): void
    {
        $this->invalidateCaches();
    }

    private function invalidateCaches(): void
    {
        Cache::forget(self::CACHE_KEY_ACTIVE_SHOPS);
        Cache::forget(PhoneObserver::CACHE_KEY_DASHBOARD);
        PhoneObserver::bumpCatalogCacheVersion();
    }
}
