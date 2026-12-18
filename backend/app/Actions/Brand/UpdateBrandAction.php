<?php

declare(strict_types=1);

namespace App\Actions\Brand;

use App\DTOs\Brand\BrandDataDto;
use App\Models\Brand;
use App\Services\UniqueSlugService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

final class UpdateBrandAction
{
    public function __construct(
        private readonly UniqueSlugService $slugService,
    ) {}

    public function execute(Brand $brand, BrandDataDto $dto): Brand
    {
        return DB::transaction(function () use ($brand, $dto): Brand {
            $oldName = $brand->name;
            $slug = $oldName !== $dto->name
                ? $this->slugService->generate(Brand::class, $dto->name, $brand->id)
                : $brand->slug;

            $logoPath = $brand->logo_path;
            if ($dto->logo !== null) {
                $stored = $dto->logo->store('brands', 'public');
                if ($stored !== false) {
                    if ($logoPath !== null) {
                        Storage::disk($brand->disk)->delete($logoPath);
                    }
                    $logoPath = $stored;
                }
            }

            $brand->update([
                'name' => $dto->name,
                'slug' => $slug,
                'logo_path' => $logoPath,
                'sort_order' => $dto->sortOrder,
                'is_active' => $dto->isActive,
            ]);

            if ($oldName !== $dto->name) {
                $brand->phones()->update(['brand' => $dto->name]);
            }

            return $brand->refresh();
        });
    }
}
