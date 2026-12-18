<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Phone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property Phone $resource
 */
class PhoneResource extends JsonResource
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
            'specs' => [
                'ram' => $this->resource->ram,
                'storage' => $this->resource->storage,
                'display' => $this->resource->display,
                'processor' => $this->resource->processor,
                'camera' => $this->resource->camera,
                'battery' => $this->resource->battery,
            ],
            'detailedSpecification' => $this->resource->detailed_specification,
            'viewsCount' => $this->resource->views_count,
            'images' => PhoneImageResource::collection($this->whenLoaded('images')),
            'shops' => PhoneShopResource::collection($this->whenLoaded('shops')),
            'createdAt' => $this->resource->created_at?->toIso8601String(),
            'updatedAt' => $this->resource->updated_at?->toIso8601String(),
        ];
    }
}
