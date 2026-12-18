<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Shop;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property Shop $resource
 */
class ShopResource extends JsonResource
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
            'websiteUrl' => $this->resource->website_url,
            'phoneNumber' => $this->resource->phone_number,
            'location' => $this->resource->location,
            'isVerified' => $this->resource->is_verified,
            'isActive' => $this->resource->is_active,
        ];
    }
}
