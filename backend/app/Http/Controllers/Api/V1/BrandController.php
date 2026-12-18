<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Actions\Phone\GetPublishedBrandsAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\BrandResource;
use Illuminate\Http\JsonResponse;

final class BrandController extends Controller
{
    public function index(GetPublishedBrandsAction $action): JsonResponse
    {
        return $this->successResponse(
            BrandResource::collection($action->execute())->resolve(request()),
        )->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    }
}
