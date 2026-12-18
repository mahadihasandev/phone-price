<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Phone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property Phone $resource
 */
class PhoneSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->resource->id,
            'name' => $this->resource->name,
            'slug' => $this->resource->slug,
            'brand' => $this->resource->brand,
            'sku' => $this->resource->sku,
            'price' => (string) $this->resource->price,
            'discountPrice' => $this->resource->discount_price !== null
                ? (string) $this->resource->discount_price
                : null,
            'currency' => $this->resource->currency,
            'stockQuantity' => $this->resource->stock_quantity,
            'status' => $this->resource->status->value,
            'condition' => $this->resource->condition->value,
            'isFeatured' => $this->resource->is_featured,
            'shortSpecification' => $this->resource->short_specification,
            'ram' => $this->resource->ram,
            'storage' => $this->resource->storage,
            'camera' => $this->resource->camera,
            'viewsCount' => $this->resource->views_count,
            'primaryImage' => PhoneImageResource::make($this->whenLoaded('primaryImage')),
            'shopsCount' => $this->whenCounted('shops'),
            'imagesCount' => $this->whenCounted('images'),
            'createdAt' => $this->resource->created_at?->toIso8601String(),
        ];
    }
}
