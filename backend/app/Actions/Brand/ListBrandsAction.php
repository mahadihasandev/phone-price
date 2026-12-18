<?php

declare(strict_types=1);

namespace App\Actions\Brand;

use App\Models\Brand;
use App\Observers\BrandObserver;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

final class ListBrandsAction
{
    /**
     * @return LengthAwarePaginator<int, Brand>
     */
    public function paginate(int $perPage = 15): LengthAwarePaginator
    {
        return Brand::query()
            ->select([
                'id',
                'name',
                'slug',
                'logo_path',
                'disk',
                'sort_order',
                'is_active',
                'created_at',
            ])
            ->withCount('phones')
            ->orderByDesc('is_active')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate($perPage);
    }

    /**
     * @return Collection<int, Brand>
     */
    public function activeForDropdown(): Collection
    {
        /** @var array<int, array<string, mixed>> $rows */
        $rows = Cache::remember(
            BrandObserver::CACHE_KEY_ACTIVE_BRANDS,
            now()->addMinutes(10),
            static fn (): array => Brand::query()
                ->select(['id', 'name', 'slug'])
                ->active()
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get()
                ->map(static fn (Brand $brand): array => [
                    'id' => $brand->id,
                    'name' => $brand->name,
                    'slug' => $brand->slug,
                ])
                ->all(),
        );

        return Brand::hydrate($rows);
    }
}
