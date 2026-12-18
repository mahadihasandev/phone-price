<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\Enums\PhoneStatus;
use App\Models\Brand;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class GetPublishedBrandsAction
{
    public const CACHE_KEY = 'api.v1.published_brands';

    /**
     * @return Collection<int, array{id: int, name: string, slug: string, relativeLogoUrl: string|null, phonesCount: int}>
     */
    public function execute(): Collection
    {
        /** @var array<int, array{id: int, name: string, slug: string, relativeLogoUrl: string|null, phonesCount: int}> $rows */
        $rows = Cache::remember(
            self::CACHE_KEY,
            now()->addMinutes(5),
            static function (): array {
                $countsByBrand = DB::table('phones')
                    ->select('brand')
                    ->selectRaw('COUNT(*) as phones_count')
                    ->where('status', PhoneStatus::Published->value)
                    ->groupBy('brand')
                    ->pluck('phones_count', 'brand');

                $activeBrands = Brand::query()
                    ->select(['id', 'name', 'slug', 'logo_path', 'disk', 'sort_order'])
                    ->active()
                    ->orderBy('sort_order')
                    ->orderBy('name')
                    ->get();

                if ($activeBrands->isEmpty()) {
                    return $countsByBrand
                        ->map(static fn (int|string $count, string $brandName): array => [
                            'id' => 0,
                            'name' => $brandName,
                            'slug' => str($brandName)->slug()->toString(),
                            'relativeLogoUrl' => null,
                            'phonesCount' => (int) $count,
                        ])
                        ->values()
                        ->all();
                }

                return $activeBrands
                    ->map(static fn (Brand $brand): array => [
                        'id' => $brand->id,
                        'name' => $brand->name,
                        'slug' => $brand->slug,
                        'relativeLogoUrl' => $brand->logo_path !== null
                            ? Storage::disk($brand->disk)->url($brand->logo_path)
                            : null,
                        'phonesCount' => (int) ($countsByBrand->get($brand->name) ?? 0),
                    ])
                    ->all();
            },
        );

        return collect($rows);
    }
}
