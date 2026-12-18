<?php

declare(strict_types=1);

namespace App\Actions\Brand;

use App\DTOs\Brand\BrandDataDto;
use App\Models\Brand;
use App\Services\UniqueSlugService;

final class CreateBrandAction
{
    public function __construct(
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(BrandDataDto $dto): Brand
    {
        $logoPath = null;
        if ($dto->logo !== null) {
            $stored = $dto->logo->store('brands', 'public');
            $logoPath = $stored !== false ? $stored : null;
        }

        return Brand::query()->create([
            'name' => $dto->name,
            'slug' => $this->slugService->generate(Brand::class, $dto->name),
            'logo_path' => $logoPath,
            'disk' => 'public',
            'sort_order' => $dto->sortOrder,
            'is_active' => $dto->isActive,
        ]);
    }
}
