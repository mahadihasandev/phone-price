<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

final readonly class DailyVisitStatDto
{
    public function __construct(
        public string $date,
        public int $totalVisits,
        public int $uniqueVisitors,
    ) {}
}
