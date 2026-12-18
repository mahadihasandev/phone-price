<?php

declare(strict_types=1);

namespace App\Services;

use App\DTOs\Phone\PhoneShopReferenceDto;
use App\Models\Phone;

final class PhoneShopSyncService
{
    /**
     * Sync multiple shop references with their per-shop price, link, and stock status.
     *
     * @param  array<int, PhoneShopReferenceDto>  $shopReferences
     */
    public function sync(Phone $phone, array $shopReferences): void
    {
        $syncPayload = [];

        foreach ($shopReferences as $reference) {
            $syncPayload[$reference->shopId] = [
                'shop_price' => $reference->shopPrice,
                'product_url' => $reference->productUrl,
                'in_stock' => $reference->inStock,
                'notes' => $reference->notes,
            ];
        }

        $phone->shops()->sync($syncPayload);
    }
}
