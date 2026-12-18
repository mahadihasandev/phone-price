<?php

declare(strict_types=1);

namespace App\Http\Requests\Brand;

use App\DTOs\Brand\BrandDataDto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

abstract class BaseBrandRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    protected function sharedBrandRules(?int $ignoreBrandId = null): array
    {
        $nameUniqueRule = Rule::unique('brands', 'name');
        if ($ignoreBrandId !== null) {
            $nameUniqueRule->ignore($ignoreBrandId);
        }

        return [
            'name' => ['required', 'string', 'min:2', 'max:100', $nameUniqueRule],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['nullable', 'boolean'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:2048'],
        ];
    }

    public function toDto(bool $defaultActive = true): BrandDataDto
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $file = $this->file('logo');
        $logo = $file instanceof UploadedFile ? $file : null;

        return new BrandDataDto(
            name: trim((string) $validated['name']),
            sortOrder: (int) ($validated['sort_order'] ?? 0),
            isActive: array_key_exists('is_active', $validated)
                ? (bool) $validated['is_active']
                : $defaultActive,
            logo: $logo,
        );
    }
}
