<?php

declare(strict_types=1);

namespace App\Actions\Analytics;

use App\DTOs\Analytics\RecordVisitDto;
use App\Models\Phone;
use App\Models\SiteVisit;
use App\Observers\PhoneObserver;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class RecordVisitAction
{
    public function fromRequest(Request $request, ?Phone $phone = null): void
    {
        $this->execute(new RecordVisitDto(
            path: '/'.ltrim($request->path(), '/'),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent(),
            referer: $request->headers->get('referer'),
            phoneId: $phone?->id,
        ));
    }

    public function execute(RecordVisitDto $dto): void
    {
        $now = CarbonImmutable::now('UTC');
        $visitorHash = hash(
            'sha256',
            ($dto->ipAddress ?? '0.0.0.0').'|'.($dto->userAgent ?? 'unknown'),
        );

        DB::transaction(function () use ($dto, $now, $visitorHash): void {
            SiteVisit::query()->create([
                'phone_id' => $dto->phoneId,
                'visitor_hash' => $visitorHash,
                'ip_address' => $dto->ipAddress,
                'user_agent' => $dto->userAgent !== null ? Str::limit($dto->userAgent, 500, '') : null,
                'path' => Str::limit($dto->path, 191, ''),
                'referer' => $dto->referer !== null ? Str::limit($dto->referer, 255, '') : null,
                'visited_date' => $now->toDateString(),
                'created_at' => $now,
            ]);

            if ($dto->phoneId !== null) {
                Phone::query()
                    ->where('id', $dto->phoneId)
                    ->increment('views_count');
            }
        });

        Cache::forget(PhoneObserver::CACHE_KEY_DASHBOARD);
    }
}
