<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

final readonly class BrandBreakdownDto
{
    public function __construct(
        public string $brand,
        public int $phonesCount,
        public int $totalViews,
    ) {}
}
