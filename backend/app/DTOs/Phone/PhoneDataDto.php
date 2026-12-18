<?php

declare(strict_types=1);

namespace App\DTOs\Phone;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use Illuminate\Http\UploadedFile;

final readonly class PhoneDataDto
{
    /**
     * @param  array<int, UploadedFile>  $newImages
     * @param  array<int, int>  $removeImageIds
     * @param  array<int, PhoneShopReferenceDto>  $shopReferences
     */
    public function __construct(
        public string $name,
        public ?int $brandId,
        public string $brand,
        public ?string $sku,
        public string $price,
        public ?string $discountPrice,
        public string $currency,
        public int $stockQuantity,
        public PhoneStatus $status,
        public PhoneCondition $condition,
        public bool $isFeatured,
        public string $shortSpecification,
        public ?string $ram,
        public ?string $storage,
        public ?string $display,
        public ?string $processor,
        public ?string $camera,
        public ?string $battery,
        public string $detailedSpecification,
        public array $newImages = [],
        public array $removeImageIds = [],
        public ?int $primaryImageId = null,
        public int $primaryNewImageIndex = 0,
        public array $shopReferences = [],
    ) {}
}
