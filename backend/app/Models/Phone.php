<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Observers\PhoneObserver;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[ObservedBy([PhoneObserver::class])]
#[Fillable([
    'created_by',
    'brand_id',
    'name',
    'slug',
    'brand',
    'sku',
    'price',
    'discount_price',
    'currency',
    'stock_quantity',
    'status',
    'condition',
    'is_featured',
    'short_specification',
    'ram',
    'storage',
    'display',
    'processor',
    'camera',
    'battery',
    'detailed_specification',
    'views_count',
])]
class Phone extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'discount_price' => 'decimal:2',
            'stock_quantity' => 'integer',
            'is_featured' => 'boolean',
            'views_count' => 'integer',
            'status' => PhoneStatus::class,
            'condition' => PhoneCondition::class,
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return BelongsTo<Brand, $this>
     */
    public function brandRecord(): BelongsTo
    {
        return $this->belongsTo(Brand::class, 'brand_id');
    }

    /**
     * @return HasMany<PhoneImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(PhoneImage::class)
            ->orderByDesc('is_primary')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * @return HasOne<PhoneImage, $this>
     */
    public function primaryImage(): HasOne
    {
        return $this->hasOne(PhoneImage::class)
            ->orderByDesc('is_primary')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * @return HasMany<SiteVisit, $this>
     */
    public function visits(): HasMany
    {
        return $this->hasMany(SiteVisit::class);
    }

    /**
     * @return BelongsToMany<Shop, $this>
     */
    public function shops(): BelongsToMany
    {
        return $this->belongsToMany(Shop::class, 'phone_shop')
            ->withPivot(['shop_price', 'product_url', 'in_stock', 'notes'])
            ->withTimestamps()
            ->orderByDesc('is_verified')
            ->orderBy('name');
    }

    /**
     * @param  Builder<Phone>  $query
     * @return Builder<Phone>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', PhoneStatus::Published);
    }

    /**
     * Tokenized word-prefix + spec search so short queries (`s`, `sa`) match
     * word starts cleanly rather than noisy single letters buried in specs.
     *
     * @param  Builder<Phone>  $query
     * @return Builder<Phone>
     */
    public function scopeSearch(Builder $query, string $term): Builder
    {
        $tokens = self::tokenizeSearch($term);
        if ($tokens === []) {
            return $query;
        }

        foreach ($tokens as $token) {
            $escaped = self::escapeLike($token);
            $prefix = "{$escaped}%";
            $afterSpace = "% {$escaped}%";
            $afterDash = "%-{$escaped}%";
            $contains = "%{$escaped}%";
            $allowSubstring = mb_strlen($token) >= 3;

            $query->where(function (Builder $subQuery) use (
                $prefix,
                $afterSpace,
                $afterDash,
                $contains,
                $allowSubstring,
            ): void {
                $subQuery
                    ->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$prefix])
                    ->orWhereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$afterSpace])
                    ->orWhereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$afterDash])
                    ->orWhereRaw("LOWER(brand) LIKE ? ESCAPE '!'", [$prefix])
                    ->orWhereRaw("LOWER(brand) LIKE ? ESCAPE '!'", [$afterSpace])
                    ->orWhereRaw("LOWER(sku) LIKE ? ESCAPE '!'", [$prefix])
                    ->orWhereRaw("LOWER(sku) LIKE ? ESCAPE '!'", [$afterDash])
                    ->orWhereRaw("LOWER(COALESCE(ram, '')) LIKE ? ESCAPE '!'", [$prefix])
                    ->orWhereRaw("LOWER(COALESCE(storage, '')) LIKE ? ESCAPE '!'", [$prefix]);

                if ($allowSubstring) {
                    $subQuery
                        ->orWhereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(brand) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(sku) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(COALESCE(short_specification, '')) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(COALESCE(processor, '')) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(COALESCE(camera, '')) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(COALESCE(display, '')) LIKE ? ESCAPE '!'", [$contains])
                        ->orWhereRaw("LOWER(COALESCE(battery, '')) LIKE ? ESCAPE '!'", [$contains]);
                }
            });
        }

        return $query;
    }

    /**
     * Ranks search hits so first-word matches (`Samsung` for `s`/`sa`) always appear
     * ahead of secondary word or specification matches.
     *
     * @param  Builder<Phone>  $query
     * @return Builder<Phone>
     */
    public function scopeOrderBySearchRelevance(Builder $query, string $term): Builder
    {
        $tokens = self::tokenizeSearch($term);
        if ($tokens === []) {
            return $query;
        }

        $normalized = implode(' ', $tokens);
        $fullEscaped = self::escapeLike($normalized);
        $firstTokenEscaped = self::escapeLike($tokens[0]);

        $fullPrefix = "{$fullEscaped}%";
        $firstPrefix = "{$firstTokenEscaped}%";
        $fullAfterSpace = "% {$fullEscaped}%";
        $fullAfterDash = "%-{$fullEscaped}%";
        $firstAfterSpace = "% {$firstTokenEscaped}%";
        $firstContains = "%{$firstTokenEscaped}%";

        return $query->orderByRaw(
            "CASE
                WHEN LOWER(name) = ? OR LOWER(brand) = ? OR LOWER(sku) = ? THEN 0
                WHEN LOWER(name) LIKE ? ESCAPE '!' OR LOWER(brand) LIKE ? ESCAPE '!' THEN 1
                WHEN LOWER(name) LIKE ? ESCAPE '!' OR LOWER(brand) LIKE ? ESCAPE '!' THEN 2
                WHEN LOWER(name) LIKE ? ESCAPE '!' OR LOWER(name) LIKE ? ESCAPE '!' OR LOWER(name) LIKE ? ESCAPE '!' THEN 3
                WHEN LOWER(name) LIKE ? ESCAPE '!' OR LOWER(brand) LIKE ? ESCAPE '!' OR LOWER(sku) LIKE ? ESCAPE '!' THEN 4
                ELSE 5
            END ASC",
            [
                $normalized,
                $normalized,
                $normalized,
                $fullPrefix,
                $fullPrefix,
                $firstPrefix,
                $firstPrefix,
                $fullAfterSpace,
                $fullAfterDash,
                $firstAfterSpace,
                $firstContains,
                $firstContains,
                $firstContains,
            ],
        );
    }

    /**
     * @return list<string>
     */
    private static function tokenizeSearch(string $term): array
    {
        $normalized = preg_replace('/\s+/u', ' ', trim($term)) ?? '';
        if ($normalized === '') {
            return [];
        }

        $parts = explode(' ', mb_strtolower($normalized));

        return array_values(array_filter(
            $parts,
            static fn (string $token): bool => $token !== '',
        ));
    }

    private static function escapeLike(string $value): string
    {
        return str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $value);
    }

    public function effectivePrice(): string
    {
        return $this->discount_price !== null ? (string) $this->discount_price : (string) $this->price;
    }
}
