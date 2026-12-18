<?php

declare(strict_types=1);

namespace App\Http\Requests\Phone;

use App\DTOs\Phone\PhoneDataDto;
use App\DTOs\Phone\PhoneShopReferenceDto;
use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Models\Brand;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

abstract class BasePhoneRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    protected function sharedPhoneRules(?int $ignorePhoneId = null): array
    {
        $skuUniqueRule = Rule::unique('phones', 'sku');
        if ($ignorePhoneId !== null) {
            $skuUniqueRule->ignore($ignorePhoneId);
        }

        return [
            'name' => ['required', 'string', 'min:2', 'max:191'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id', 'required_without:brand'],
            'brand' => ['nullable', 'string', 'min:2', 'max:100', 'required_without:brand_id'],
            'sku' => ['nullable', 'string', 'max:80', $skuUniqueRule],
            'price' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'discount_price' => ['nullable', 'numeric', 'min:0.01', 'lt:price'],
            'currency' => ['required', 'string', 'max:10'],
            'stock_quantity' => ['required', 'integer', 'min:0', 'max:1000000'],
            'status' => ['required', Rule::enum(PhoneStatus::class)],
            'condition' => ['required', Rule::enum(PhoneCondition::class)],
            'is_featured' => ['nullable', 'boolean'],
            'short_specification' => ['required', 'string', 'min:5', 'max:500'],
            'ram' => ['nullable', 'string', 'max:64'],
            'storage' => ['nullable', 'string', 'max:64'],
            'display' => ['nullable', 'string', 'max:120'],
            'processor' => ['nullable', 'string', 'max:120'],
            'camera' => ['nullable', 'string', 'max:120'],
            'battery' => ['nullable', 'string', 'max:80'],
            'detailed_specification' => ['required', 'string', 'min:10'],
            'shop_references' => ['required', 'array', 'min:1', 'max:30'],
            'shop_references.*.shop_id' => ['required', 'integer', 'distinct', 'exists:shops,id'],
            'shop_references.*.shop_price' => ['nullable', 'numeric', 'min:0.01', 'max:99999999.99'],
            'shop_references.*.product_url' => ['nullable', 'url', 'max:500'],
            'shop_references.*.in_stock' => ['nullable', 'boolean'],
            'shop_references.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'images.required' => 'Please upload at least 2 phone images.',
            'images.min' => 'A phone product must have at least 2 images.',
            'images.*.image' => 'Every uploaded file must be a valid image.',
            'images.*.max' => 'Each image must be 2MB or smaller.',
            'shop_references.required' => 'Please attach at least 1 shop reference for this phone.',
            'shop_references.min' => 'Please attach at least 1 shop reference for this phone.',
            'shop_references.*.shop_id.distinct' => 'Each shop can only be referenced once per phone.',
        ];
    }

    public function toDto(): PhoneDataDto
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        /** @var array<int, UploadedFile> $newImages */
        $newImages = array_values(array_filter(
            $this->file('images', []),
            static fn (mixed $file): bool => $file instanceof UploadedFile,
        ));

        /** @var array<int, int> $removeImageIds */
        $removeImageIds = array_values(array_map(
            static fn (mixed $id): int => (int) $id,
            (array) ($validated['remove_image_ids'] ?? []),
        ));

        /** @var array<int, PhoneShopReferenceDto> $shopReferences */
        $shopReferences = [];
        foreach ((array) ($validated['shop_references'] ?? []) as $ref) {
            if (! is_array($ref)) {
                continue;
            }
            $shopReferences[] = new PhoneShopReferenceDto(
                shopId: (int) $ref['shop_id'],
                shopPrice: isset($ref['shop_price']) && $ref['shop_price'] !== ''
                    ? number_format((float) $ref['shop_price'], 2, '.', '')
                    : null,
                productUrl: isset($ref['product_url']) && trim((string) $ref['product_url']) !== ''
                    ? trim((string) $ref['product_url'])
                    : null,
                inStock: (bool) ($ref['in_stock'] ?? false),
                notes: isset($ref['notes']) && trim((string) $ref['notes']) !== ''
                    ? trim((string) $ref['notes'])
                    : null,
            );
        }

        $brandId = isset($validated['brand_id']) && $validated['brand_id'] !== ''
            ? (int) $validated['brand_id']
            : null;
        $brandName = isset($validated['brand']) ? trim((string) $validated['brand']) : '';

        if ($brandId !== null) {
            /** @var Brand|null $selectedBrand */
            $selectedBrand = Brand::query()->select(['id', 'name'])->find($brandId);
            if ($selectedBrand !== null) {
                $brandName = $selectedBrand->name;
            }
        }

        return new PhoneDataDto(
            name: trim((string) $validated['name']),
            brandId: $brandId,
            brand: $brandName,
            sku: isset($validated['sku']) && trim((string) $validated['sku']) !== ''
                ? trim((string) $validated['sku'])
                : null,
            price: number_format((float) $validated['price'], 2, '.', ''),
            discountPrice: isset($validated['discount_price']) && $validated['discount_price'] !== ''
                ? number_format((float) $validated['discount_price'], 2, '.', '')
                : null,
            currency: strtoupper(trim((string) $validated['currency'])),
            stockQuantity: (int) $validated['stock_quantity'],
            status: PhoneStatus::from((string) $validated['status']),
            condition: PhoneCondition::from((string) $validated['condition']),
            isFeatured: (bool) ($validated['is_featured'] ?? false),
            shortSpecification: trim((string) $validated['short_specification']),
            ram: $this->nullableTrim($validated['ram'] ?? null),
            storage: $this->nullableTrim($validated['storage'] ?? null),
            display: $this->nullableTrim($validated['display'] ?? null),
            processor: $this->nullableTrim($validated['processor'] ?? null),
            camera: $this->nullableTrim($validated['camera'] ?? null),
            battery: $this->nullableTrim($validated['battery'] ?? null),
            detailedSpecification: trim((string) $validated['detailed_specification']),
            newImages: $newImages,
            removeImageIds: $removeImageIds,
            primaryImageId: isset($validated['primary_image_id']) && $validated['primary_image_id'] !== ''
                ? (int) $validated['primary_image_id']
                : null,
            primaryNewImageIndex: (int) ($validated['primary_new_image_index'] ?? 0),
            shopReferences: $shopReferences,
        );
    }

    private function nullableTrim(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }
}
