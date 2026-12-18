<?php

declare(strict_types=1);

namespace App\Http\Requests\Brand;

use App\Models\Brand;

final class StoreBrandRequest extends BaseBrandRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Brand::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return $this->sharedBrandRules();
    }
}
