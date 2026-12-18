<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

final readonly class RecordVisitDto
{
    public function __construct(
        public string $path,
        public ?string $ipAddress,
        public ?string $userAgent,
        public ?string $referer,
        public ?int $phoneId = null,
    ) {}
}
