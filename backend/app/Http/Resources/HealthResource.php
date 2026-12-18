<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\DTOs\HealthStatusDto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property HealthStatusDto $resource
 */
class HealthResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'status' => $this->resource->status->value,
            'environment' => $this->resource->environment,
            'timestamp' => $this->resource->timestamp->toIso8601String(),
        ];
    }
}
