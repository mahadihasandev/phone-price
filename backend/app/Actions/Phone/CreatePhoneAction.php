<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\DTOs\Phone\PhoneDataDto;
use App\Models\Brand;
use App\Models\Phone;
use App\Models\User;
use App\Services\PhoneImageService;
use App\Services\PhoneShopSyncService;
use App\Services\UniqueSlugService;
use Illuminate\Support\Facades\DB;

final class CreatePhoneAction
{
    public function __construct(
        private readonly PhoneImageService $imageService,
        private readonly PhoneShopSyncService $shopSyncService,
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(PhoneDataDto $dto, User $creator): Phone
    {
        return DB::transaction(function () use ($dto, $creator): Phone {
            $brandId = $dto->brandId;
            $brandName = $dto->brand;

            if ($brandId === null && $brandName !== '') {
                $brandRecord = Brand::query()->firstOrCreate(
                    ['name' => $brandName],
                    [
                        'slug' => $this->slugService->generate(Brand::class, $brandName),
                        'is_active' => true,
                    ],
                );
                $brandId = $brandRecord->id;
                $brandName = $brandRecord->name;
            }

            $phone = Phone::query()->create([
                'created_by' => $creator->id,
                'brand_id' => $brandId,
                'name' => $dto->name,
                'slug' => $this->slugService->generate(Phone::class, "{$brandName} {$dto->name}"),
                'brand' => $brandName,
                'sku' => $dto->sku,
                'price' => $dto->price,
                'discount_price' => $dto->discountPrice,
                'currency' => $dto->currency,
                'stock_quantity' => $dto->stockQuantity,
                'status' => $dto->status,
                'condition' => $dto->condition,
                'is_featured' => $dto->isFeatured,
                'short_specification' => $dto->shortSpecification,
                'ram' => $dto->ram,
                'storage' => $dto->storage,
                'display' => $dto->display,
                'processor' => $dto->processor,
                'camera' => $dto->camera,
                'battery' => $dto->battery,
                'detailed_specification' => $dto->detailedSpecification,
            ]);

            $this->imageService->storeImages(
                phone: $phone,
                files: $dto->newImages,
                startOrder: 0,
                primaryNewIndex: $dto->primaryNewImageIndex,
            );
            $this->imageService->ensurePrimaryImageExists($phone);
            $this->shopSyncService->sync($phone, $dto->shopReferences);

            return $phone->load(['images', 'shops']);
        });
    }
}
