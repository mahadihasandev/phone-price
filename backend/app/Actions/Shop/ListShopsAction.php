<?php

declare(strict_types=1);

namespace App\Actions\Shop;

use App\Models\Shop;
use App\Observers\ShopObserver;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

final class ListShopsAction
{
    /**
     * @return LengthAwarePaginator<int, Shop>
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return Shop::query()
            ->select([
                'id',
                'name',
                'slug',
                'website_url',
                'phone_number',
                'location',
                'is_verified',
                'is_active',
                'created_at',
            ])
            ->withCount('phones')
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->paginate($perPage);
    }

    /**
     * @return Collection<int, Shop>
     */
    public function activeForDropdown(): Collection
    {
        /** @var array<int, array<string, mixed>> $rows */
        $rows = Cache::remember(
            ShopObserver::CACHE_KEY_ACTIVE_SHOPS,
            now()->addMinutes(10),
            static fn (): array => Shop::query()
                ->select(['id', 'name', 'location', 'is_verified'])
                ->active()
                ->orderBy('name')
                ->get()
                ->map(static fn (Shop $shop): array => [
                    'id' => $shop->id,
                    'name' => $shop->name,
                    'location' => $shop->location,
                    'is_verified' => $shop->is_verified,
                ])
                ->all(),
        );

        return Shop::hydrate($rows);
    }
}
