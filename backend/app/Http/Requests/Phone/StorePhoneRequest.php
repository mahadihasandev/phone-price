<?php

declare(strict_types=1);

namespace App\Http\Requests\Phone;

use App\Models\Phone;

final class StorePhoneRequest extends BasePhoneRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Phone::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return array_merge($this->sharedPhoneRules(), [
            'images' => ['required', 'array', 'min:2', 'max:10'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:2048'],
            'primary_new_image_index' => ['nullable', 'integer', 'min:0', 'max:9'],
        ]);
    }
}
