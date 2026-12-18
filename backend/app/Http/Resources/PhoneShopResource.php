<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Shop;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property Shop $resource
 */
class PhoneShopResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var object{shop_price: string|null, product_url: string|null, in_stock: bool|int, notes: string|null}|null $pivot */
        $pivot = $this->resource->pivot;

        return [
            'id' => $this->resource->id,
            'name' => $this->resource->name,
            'slug' => $this->resource->slug,
            'websiteUrl' => $this->resource->website_url,
            'location' => $this->resource->location,
            'isVerified' => $this->resource->is_verified,
            'shopPrice' => $pivot?->shop_price,
            'productUrl' => $pivot?->product_url,
            'inStock' => (bool) ($pivot?->in_stock ?? false),
            'notes' => $pivot?->notes,
        ];
    }
}
