<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

use App\Models\Phone;
use App\Models\SiteVisit;
use Illuminate\Support\Collection;

final readonly class DashboardStatsDto
{
    /**
     * @param  Collection<int, Phone>  $mostVisitedPhones
     * @param  Collection<int, DailyVisitStatDto>  $dailyVisits
     * @param  Collection<int, BrandBreakdownDto>  $brandBreakdown
     * @param  Collection<int, SiteVisit>  $recentVisits
     */
    public function __construct(
        public int $totalVisits,
        public int $todayVisits,
        public int $uniqueVisitors,
        public int $todayUniqueVisitors,
        public int $totalPhones,
        public int $publishedPhones,
        public int $draftPhones,
        public int $outOfStockPhones,
        public int $totalProductViews,
        public int $totalImages,
        public int $totalShops,
        public Collection $mostVisitedPhones,
        public Collection $dailyVisits,
        public Collection $brandBreakdown,
        public Collection $recentVisits,
    ) {}
}
