<?php

declare(strict_types=1);

namespace App\Observers;

use App\Actions\Phone\GetPublishedBrandsAction;
use App\Models\Brand;
use Illuminate\Support\Facades\Cache;

final class BrandObserver
{
    public const CACHE_KEY_ACTIVE_BRANDS = 'brands.active_dropdown';

    public function created(Brand $brand): void
    {
        $this->invalidate();
    }

    public function updated(Brand $brand): void
    {
        $this->invalidate();
    }

    public function deleted(Brand $brand): void
    {
        $this->invalidate();
    }

    private function invalidate(): void
    {
        Cache::forget(self::CACHE_KEY_ACTIVE_BRANDS);
        Cache::forget(GetPublishedBrandsAction::CACHE_KEY);
        Cache::forget(PhoneObserver::CACHE_KEY_BRANDS);
        Cache::forget(PhoneObserver::CACHE_KEY_DASHBOARD);
        PhoneObserver::bumpCatalogCacheVersion();
    }
}
