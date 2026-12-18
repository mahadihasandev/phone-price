<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\DTOs\Phone\PhoneFilterDto;
use App\Models\Phone;
use App\Observers\PhoneObserver;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

final class ListPhonesAction
{
    /**
     * @return LengthAwarePaginator<int, Phone>
     */
    public function execute(PhoneFilterDto $filter, bool $publishedOnly = false): LengthAwarePaginator
    {
        $query = Phone::query()
            ->select([
                'id',
                'created_by',
                'name',
                'slug',
                'brand',
                'sku',
                'price',
                'discount_price',
                'currency',
                'stock_quantity',
                'status',
                'condition',
                'is_featured',
                'short_specification',
                'ram',
                'storage',
                'display',
                'processor',
                'camera',
                'battery',
                'views_count',
                'created_at',
                'updated_at',
            ])
            ->with(['primaryImage'])
            ->withCount(['images', 'shops']);

        if ($publishedOnly) {
            $query->published();
        } elseif ($filter->status !== null) {
            $query->where('status', $filter->status);
        }

        if ($filter->brand !== null) {
            $query->where('brand', $filter->brand);
        }

        if ($filter->featured !== null) {
            $query->where('is_featured', $filter->featured);
        }

        if ($filter->search !== null) {
            $query->search($filter->search)
                ->orderBySearchRelevance($filter->search);
        }

        if ($filter->collection !== null) {
            $this->applyCollectionFilter($query, $filter->collection, $filter->sort, $publishedOnly);
        } else {
            $this->applySortOrder($query, $filter->sort);
        }

        return $query->paginate($filter->perPage)->withQueryString();
    }

    /**
     * @param  Builder<Phone>  $query
     */
    private function applySortOrder(Builder $query, string $sort): void
    {
        match ($sort) {
            'most_visited' => $query->orderByDesc('views_count')->orderByDesc('id'),
            'price_asc' => $query->orderByRaw('(COALESCE(discount_price, price) + 0) ASC')->orderByDesc('id'),
            'price_desc' => $query->orderByRaw('(COALESCE(discount_price, price) + 0) DESC')->orderByDesc('id'),
            default => $query->orderByDesc('created_at')->orderByDesc('id'),
        };
    }

    /**
     * Applies curated collection filtering and ranking for value, budget, and reasonable tiers.
     *
     * @param  Builder<Phone>  $query
     */
    private function applyCollectionFilter(
        Builder $query,
        string $collection,
        string $sort,
        bool $publishedOnly,
    ): void {
        if ($collection === 'budget') {
            if ($sort === 'latest') {
                $query->orderByRaw('(COALESCE(discount_price, price) + 0) ASC')->orderByDesc('id');
            } else {
                $this->applySortOrder($query, $sort);
            }

            return;
        }

        if ($collection === 'reasonable') {
            $ceiling = $this->computeReasonablePriceCeiling($publishedOnly);
            if ($ceiling !== null) {
                $query->whereRaw('(COALESCE(discount_price, price) + 0) <= (? + 0)', [$ceiling]);
            }

            if ($sort === 'latest') {
                $query->orderByDesc('is_featured')
                    ->orderByRaw('(COALESCE(discount_price, price) + 0) ASC')
                    ->orderByDesc('id');
            } else {
                $this->applySortOrder($query, $sort);
            }

            return;
        }

        if ($collection === 'value') {
            $orderedIds = $this->computeValueRankedPhoneIds($publishedOnly);
            if ($orderedIds !== [] && $sort === 'latest') {
                $cases = [];
                foreach ($orderedIds as $rank => $id) {
                    $cases[] = 'WHEN '.(int) $id.' THEN '.(int) $rank;
                }
                $query->whereIn('id', $orderedIds)
                    ->orderByRaw('CASE id '.implode(' ', $cases).' ELSE '.count($orderedIds).' END');

                return;
            }

            $this->applySortOrder($query, $sort);
        }
    }

    private function computeReasonablePriceCeiling(bool $publishedOnly): ?float
    {
        $baseQuery = Phone::query();
        if ($publishedOnly) {
            $baseQuery->published();
        }

        /** @var list<float> $prices */
        $prices = $baseQuery
            ->get(['price', 'discount_price'])
            ->map(static fn (Phone $phone): float => (float) ($phone->discount_price ?? $phone->price))
            ->filter(static fn (float $amount): bool => $amount > 0)
            ->sort()
            ->values()
            ->all();

        $count = count($prices);
        if ($count <= 2) {
            return null;
        }

        $cutoffIndex = min($count - 1, max(1, (int) ceil($count * 0.6) - 1));

        return $prices[$cutoffIndex];
    }

    /**
     * @return list<int>
     */
    private function computeValueRankedPhoneIds(bool $publishedOnly): array
    {
        $baseQuery = Phone::query();
        if ($publishedOnly) {
            $baseQuery->published();
        }

        return $baseQuery
            ->get(['id', 'price', 'discount_price', 'ram', 'storage', 'is_featured'])
            ->map(static function (Phone $phone): array {
                $official = (float) $phone->price;
                $effective = (float) ($phone->discount_price ?? $phone->price);
                $ramGb = self::parseFirstNumber($phone->ram);
                $storageGb = self::parseFirstNumber($phone->storage);
                $discountPct = ($official > 0 && $effective < $official)
                    ? (($official - $effective) / $official) * 100.0
                    : 0.0;

                $priceUnits = max(1.0, $effective / 10000.0);
                $specScore = ($ramGb * 3.0) + ($storageGb * 0.04);
                $valueScore = ($specScore / $priceUnits) + ($discountPct * 0.15) + ($phone->is_featured ? 0.5 : 0.0);

                return [
                    'id' => (int) $phone->id,
                    'score' => $valueScore,
                    'effective' => $effective,
                ];
            })
            ->sort(static function (array $a, array $b): int {
                $scoreCmp = $b['score'] <=> $a['score'];
                if ($scoreCmp !== 0) {
                    return $scoreCmp;
                }

                return $a['effective'] <=> $b['effective'];
            })
            ->pluck('id')
            ->values()
            ->all();
    }

    private static function parseFirstNumber(?string $value): float
    {
        if ($value === null || $value === '') {
            return 0.0;
        }

        if (preg_match('/(\d+(?:\.\d+)?)/', $value, $matches) === 1) {
            return (float) $matches[1];
        }

        return 0.0;
    }

    /**
     * @return Collection<int, string>
     */
    public function distinctBrands(): Collection
    {
        /** @var array<int, string> $brands */
        $brands = Cache::remember(
            PhoneObserver::CACHE_KEY_BRANDS,
            now()->addMinutes(10),
            static fn (): array => Phone::query()
                ->select('brand')
                ->distinct()
                ->orderBy('brand')
                ->pluck('brand')
                ->all(),
        );

        return collect($brands);
    }
}
