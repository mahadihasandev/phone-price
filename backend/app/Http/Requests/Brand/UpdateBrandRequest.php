<?php

declare(strict_types=1);

namespace App\Http\Requests\Brand;

use App\Models\Brand;

final class UpdateBrandRequest extends BaseBrandRequest
{
    public function authorize(): bool
    {
        /** @var Brand|null $brand */
        $brand = $this->route('brand');

        return $brand !== null && ($this->user()?->can('update', $brand) ?? false);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Brand|null $brand */
        $brand = $this->route('brand');

        return $this->sharedBrandRules($brand?->id);
    }
}
