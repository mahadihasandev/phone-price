<?php

declare(strict_types=1);

namespace App\DTOs\Phone;

final readonly class PhoneShopReferenceDto
{
    public function __construct(
        public int $shopId,
        public ?string $shopPrice,
        public ?string $productUrl,
        public bool $inStock,
        public ?string $notes,
    ) {}
}
