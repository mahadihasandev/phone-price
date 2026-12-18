<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Actions\Analytics\RecordVisitAction;
use App\Actions\Phone\GetPhoneBySlugAction;
use App\Actions\Phone\ListPhonesAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Phone\PhoneFilterRequest;
use App\Http\Resources\PhoneResource;
use App\Http\Resources\PhoneSummaryResource;
use App\Observers\PhoneObserver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Cache;

final class PhoneController extends Controller
{
    public function index(
        PhoneFilterRequest $request,
        ListPhonesAction $listPhones,
        RecordVisitAction $recordVisit,
    ): JsonResponse {
        $filter = $request->toDto();
        $cacheKey = sprintf(
            'api.v1.phones.json.v%d.%s',
            PhoneObserver::catalogCacheVersion(),
            md5(json_encode([
                'host' => $request->getSchemeAndHttpHost(),
                'brand' => $filter->brand,
                'featured' => $filter->featured,
                'collection' => $filter->collection,
                'search' => $filter->search,
                'sort' => $filter->sort,
                'page' => Paginator::resolveCurrentPage(),
                'perPage' => $filter->perPage,
            ], JSON_THROW_ON_ERROR)),
        );

        /** @var array<string, mixed> $payload */
        $payload = Cache::remember(
            $cacheKey,
            now()->addMinutes(5),
            function () use ($listPhones, $filter): array {
                $phones = $listPhones->execute($filter, publishedOnly: true);

                /** @var array<string, mixed> $data */
                $data = $this->paginatedResponse($phones, PhoneSummaryResource::class)->getData(true);

                return $data;
            },
        );

        $visitKey = 'visit.dedupe.'.md5(($request->ip() ?? '0.0.0.0').'|'.$request->path());
        if (Cache::add($visitKey, 1, now()->addMinutes(5))) {
            app()->terminating(static function () use ($recordVisit, $request): void {
                $recordVisit->fromRequest($request);
            });
        }

        return response()
            ->json($payload)
            ->header('Cache-Control', 'public, max-age=30, stale-while-revalidate=300');
    }

    public function show(
        Request $request,
        string $slug,
        GetPhoneBySlugAction $getPhoneBySlug,
        RecordVisitAction $recordVisit,
    ): JsonResponse {
        $phone = $getPhoneBySlug->execute($slug, publishedOnly: true);
        $recordVisit->fromRequest($request, $phone);
        $phone->refresh();

        return $this->successResponse(PhoneResource::make($phone));
    }
}
