<?php

declare(strict_types=1);

namespace App\DTOs\Shop;

final readonly class ShopDataDto
{
    public function __construct(
        public string $name,
        public ?string $websiteUrl,
        public ?string $phoneNumber,
        public ?string $location,
        public bool $isVerified,
        public bool $isActive,
    ) {}
}
