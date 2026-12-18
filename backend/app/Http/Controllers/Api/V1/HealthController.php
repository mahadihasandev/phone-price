<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Actions\Health\GetSystemHealthAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\HealthResource;
use Illuminate\Http\JsonResponse;

final class HealthController extends Controller
{
    public function __invoke(GetSystemHealthAction $action): JsonResponse
    {
        $healthStatus = $action->execute();

        return $this->successResponse(
            data: HealthResource::make($healthStatus),
        );
    }
}
