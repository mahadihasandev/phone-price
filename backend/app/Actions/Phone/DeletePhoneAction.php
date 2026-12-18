<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\Models\Phone;
use App\Services\PhoneImageService;
use Illuminate\Support\Facades\DB;

final class DeletePhoneAction
{
    public function __construct(
        private readonly PhoneImageService $imageService,
    ) {}

    public function execute(Phone $phone): void
    {
        DB::transaction(function () use ($phone): void {
            $this->imageService->deleteAllForPhone($phone);
            $phone->delete();
        });
    }
}
