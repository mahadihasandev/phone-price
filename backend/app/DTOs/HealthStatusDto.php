<?php

declare(strict_types=1);

namespace App\DTOs;

use App\Enums\SystemStatus;
use Carbon\CarbonImmutable;

final readonly class HealthStatusDto
{
    public function __construct(
        public SystemStatus $status,
        public string $environment,
        public CarbonImmutable $timestamp,
    ) {}
}
