<?php

declare(strict_types=1);

namespace App\Actions\Health;

use App\DTOs\HealthStatusDto;
use App\Enums\SystemStatus;
use Carbon\CarbonImmutable;

final class GetSystemHealthAction
{
    public function execute(): HealthStatusDto
    {
        return new HealthStatusDto(
            status: SystemStatus::Ok,
            environment: (string) config('app.env'),
            timestamp: CarbonImmutable::now('UTC'),
        );
    }
}
