<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\DTOs\Phone\PhoneDataDto;
use App\Models\Brand;
use App\Models\Phone;
use App\Services\PhoneImageService;
use App\Services\PhoneShopSyncService;
use App\Services\UniqueSlugService;
use Illuminate\Support\Facades\DB;

final class UpdatePhoneAction
{
    public function __construct(
        private readonly PhoneImageService $imageService,
        private readonly PhoneShopSyncService $shopSyncService,
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(Phone $phone, PhoneDataDto $dto): Phone
    {
        return DB::transaction(function () use ($phone, $dto): Phone {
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

            $slug = ($phone->name !== $dto->name || $phone->brand !== $brandName)
                ? $this->slugService->generate(Phone::class, "{$brandName} {$dto->name}", $phone->id)
                : $phone->slug;

            $phone->update([
                'brand_id' => $brandId,
                'name' => $dto->name,
                'slug' => $slug,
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

            $this->imageService->removeImages($phone, $dto->removeImageIds);

            $maxSortOrder = (int) ($phone->images()->max('sort_order') ?? -1);
            $this->imageService->storeImages(
                phone: $phone,
                files: $dto->newImages,
                startOrder: $maxSortOrder + 1,
            );

            if ($dto->primaryImageId !== null) {
                $this->imageService->setPrimaryImage($phone, $dto->primaryImageId);
            }
            $this->imageService->ensurePrimaryImageExists($phone);
            $this->shopSyncService->sync($phone, $dto->shopReferences);

            return $phone->refresh()->load(['images', 'shops']);
        });
    }
}
