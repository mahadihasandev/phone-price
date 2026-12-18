<?php

declare(strict_types=1);

namespace App\Models;

use App\Observers\ShopObserver;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[ObservedBy([ShopObserver::class])]
#[Fillable([
    'name',
    'slug',
    'website_url',
    'phone_number',
    'location',
    'is_verified',
    'is_active',
])]
class Shop extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_verified' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsToMany<Phone, $this>
     */
    public function phones(): BelongsToMany
    {
        return $this->belongsToMany(Phone::class, 'phone_shop')
            ->withPivot(['shop_price', 'product_url', 'in_stock', 'notes'])
            ->withTimestamps();
    }

    /**
     * @param  Builder<Shop>  $query
     * @return Builder<Shop>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
