<?php

declare(strict_types=1);

namespace App\Actions\Shop;

use App\DTOs\Shop\ShopDataDto;
use App\Models\Shop;
use App\Services\UniqueSlugService;

final class UpdateShopAction
{
    public function __construct(
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(Shop $shop, ShopDataDto $dto): Shop
    {
        $slug = $shop->name !== $dto->name
            ? $this->slugService->generate(Shop::class, $dto->name, $shop->id)
            : $shop->slug;

        $shop->update([
            'name' => $dto->name,
            'slug' => $slug,
            'website_url' => $dto->websiteUrl,
            'phone_number' => $dto->phoneNumber,
            'location' => $dto->location,
            'is_verified' => $dto->isVerified,
            'is_active' => $dto->isActive,
        ]);

        return $shop->refresh();
    }
}
