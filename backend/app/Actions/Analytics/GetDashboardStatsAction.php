<?php

declare(strict_types=1);

namespace App\Actions\Analytics;

use App\DTOs\Analytics\BrandBreakdownDto;
use App\DTOs\Analytics\DailyVisitStatDto;
use App\DTOs\Analytics\DashboardStatsDto;
use App\Enums\PhoneStatus;
use App\Models\Phone;
use App\Models\PhoneImage;
use App\Models\Shop;
use App\Models\SiteVisit;
use App\Observers\PhoneObserver;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

final class GetDashboardStatsAction
{
    public function execute(): DashboardStatsDto
    {
        /**
         * Cache only plain scalar/array structures so Laravel 13's `serializable_classes => false`
         * cache hardening never produces `__PHP_Incomplete_Class`.
         *
         * @var array{
         *     totalVisits: int,
         *     todayVisits: int,
         *     uniqueVisitors: int,
         *     todayUniqueVisitors: int,
         *     totalPhones: int,
         *     publishedPhones: int,
         *     draftPhones: int,
         *     outOfStockPhones: int,
         *     totalProductViews: int,
         *     totalImages: int,
         *     totalShops: int,
         *     dailyVisits: array<int, array{date: string, totalVisits: int, uniqueVisitors: int}>,
         *     brandBreakdown: array<int, array{brand: string, phonesCount: int, totalViews: int}>
         * } $cachedAggregates
         */
        $cachedAggregates = Cache::remember(
            PhoneObserver::CACHE_KEY_DASHBOARD,
            now()->addMinutes(5),
            fn (): array => $this->computeAggregates(),
        );

        $mostVisitedPhones = Phone::query()
            ->select([
                'id',
                'name',
                'slug',
                'brand',
                'price',
                'discount_price',
                'currency',
                'status',
                'views_count',
            ])
            ->with(['primaryImage'])
            ->withCount('shops')
            ->orderByDesc('views_count')
            ->orderByDesc('id')
            ->limit(8)
            ->get();

        $recentVisits = SiteVisit::query()
            ->select(['id', 'phone_id', 'path', 'ip_address', 'visited_date', 'created_at'])
            ->with(['phone:id,name,brand,slug'])
            ->orderByDesc('id')
            ->limit(12)
            ->get();

        /** @var Collection<int, DailyVisitStatDto> $dailyVisits */
        $dailyVisits = collect($cachedAggregates['dailyVisits'])->map(
            static fn (array $row): DailyVisitStatDto => new DailyVisitStatDto(
                date: $row['date'],
                totalVisits: $row['totalVisits'],
                uniqueVisitors: $row['uniqueVisitors'],
            ),
        );

        /** @var Collection<int, BrandBreakdownDto> $brandBreakdown */
        $brandBreakdown = collect($cachedAggregates['brandBreakdown'])->map(
            static fn (array $row): BrandBreakdownDto => new BrandBreakdownDto(
                brand: $row['brand'],
                phonesCount: $row['phonesCount'],
                totalViews: $row['totalViews'],
            ),
        );

        return new DashboardStatsDto(
            totalVisits: $cachedAggregates['totalVisits'],
            todayVisits: $cachedAggregates['todayVisits'],
            uniqueVisitors: $cachedAggregates['uniqueVisitors'],
            todayUniqueVisitors: $cachedAggregates['todayUniqueVisitors'],
            totalPhones: $cachedAggregates['totalPhones'],
            publishedPhones: $cachedAggregates['publishedPhones'],
            draftPhones: $cachedAggregates['draftPhones'],
            outOfStockPhones: $cachedAggregates['outOfStockPhones'],
            totalProductViews: $cachedAggregates['totalProductViews'],
            totalImages: $cachedAggregates['totalImages'],
            totalShops: $cachedAggregates['totalShops'],
            mostVisitedPhones: $mostVisitedPhones,
            dailyVisits: $dailyVisits,
            brandBreakdown: $brandBreakdown,
            recentVisits: $recentVisits,
        );
    }

    /**
     * @return array{
     *     totalVisits: int,
     *     todayVisits: int,
     *     uniqueVisitors: int,
     *     todayUniqueVisitors: int,
     *     totalPhones: int,
     *     publishedPhones: int,
     *     draftPhones: int,
     *     outOfStockPhones: int,
     *     totalProductViews: int,
     *     totalImages: int,
     *     totalShops: int,
     *     dailyVisits: array<int, array{date: string, totalVisits: int, uniqueVisitors: int}>,
     *     brandBreakdown: array<int, array{brand: string, phonesCount: int, totalViews: int}>
     * }
     */
    private function computeAggregates(): array
    {
        $today = CarbonImmutable::now('UTC')->toDateString();
        $sevenDaysAgo = CarbonImmutable::now('UTC')->subDays(6)->toDateString();

        $totalVisits = SiteVisit::query()->count();
        $todayVisits = SiteVisit::query()->where('visited_date', $today)->count();
        $uniqueVisitors = (int) SiteVisit::query()->distinct('visitor_hash')->count('visitor_hash');
        $todayUniqueVisitors = (int) SiteVisit::query()
            ->where('visited_date', $today)
            ->distinct('visitor_hash')
            ->count('visitor_hash');

        /** @var object{total: int|string, published: int|string|null, draft: int|string|null, out_of_stock: int|string|null, total_views: int|string|null}|null $phoneAggregates */
        $phoneAggregates = Phone::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as published', [PhoneStatus::Published->value])
            ->selectRaw('SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as draft', [PhoneStatus::Draft->value])
            ->selectRaw('SUM(CASE WHEN status = ? THEN 1 ELSE 0 END) as out_of_stock', [PhoneStatus::OutOfStock->value])
            ->selectRaw('COALESCE(SUM(views_count), 0) as total_views')
            ->first();

        $dailyRows = SiteVisit::query()
            ->select('visited_date')
            ->selectRaw('COUNT(*) as total_visits')
            ->selectRaw('COUNT(DISTINCT visitor_hash) as unique_visitors')
            ->where('visited_date', '>=', $sevenDaysAgo)
            ->groupBy('visited_date')
            ->orderBy('visited_date')
            ->get()
            ->keyBy(static fn (SiteVisit $row): string => $row->visited_date->toDateString());

        $dailyVisits = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = CarbonImmutable::now('UTC')->subDays($i)->toDateString();
            /** @var object{total_visits?: int|string, unique_visitors?: int|string}|null $row */
            $row = $dailyRows->get($date);
            $dailyVisits[] = [
                'date' => $date,
                'totalVisits' => (int) ($row?->total_visits ?? 0),
                'uniqueVisitors' => (int) ($row?->unique_visitors ?? 0),
            ];
        }

        $brandBreakdown = DB::table('phones')
            ->select('brand')
            ->selectRaw('COUNT(*) as phones_count')
            ->selectRaw('COALESCE(SUM(views_count), 0) as total_views')
            ->groupBy('brand')
            ->orderByDesc('total_views')
            ->orderByDesc('phones_count')
            ->limit(8)
            ->get()
            ->map(static fn (object $row): array => [
                'brand' => (string) $row->brand,
                'phonesCount' => (int) $row->phones_count,
                'totalViews' => (int) $row->total_views,
            ])
            ->all();

        return [
            'totalVisits' => $totalVisits,
            'todayVisits' => $todayVisits,
            'uniqueVisitors' => $uniqueVisitors,
            'todayUniqueVisitors' => $todayUniqueVisitors,
            'totalPhones' => (int) ($phoneAggregates?->total ?? 0),
            'publishedPhones' => (int) ($phoneAggregates?->published ?? 0),
            'draftPhones' => (int) ($phoneAggregates?->draft ?? 0),
            'outOfStockPhones' => (int) ($phoneAggregates?->out_of_stock ?? 0),
            'totalProductViews' => (int) ($phoneAggregates?->total_views ?? 0),
            'totalImages' => PhoneImage::query()->count(),
            'totalShops' => Shop::query()->active()->count(),
            'dailyVisits' => $dailyVisits,
            'brandBreakdown' => $brandBreakdown,
        ];
    }
}
