<?php

declare(strict_types=1);

namespace App\Actions\Shop;

use App\DTOs\Shop\ShopDataDto;
use App\Models\Shop;
use App\Services\UniqueSlugService;

final class CreateShopAction
{
    public function __construct(
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(ShopDataDto $dto): Shop
    {
        return Shop::query()->create([
            'name' => $dto->name,
            'slug' => $this->slugService->generate(Shop::class, $dto->name),
            'website_url' => $dto->websiteUrl,
            'phone_number' => $dto->phoneNumber,
            'location' => $dto->location,
            'is_verified' => $dto->isVerified,
            'is_active' => $dto->isActive,
        ]);
    }
}
