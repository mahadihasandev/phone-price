<?php

declare(strict_types=1);

namespace App\Http\Requests\Phone;

use App\Models\Phone;
use Illuminate\Validation\Validator;

final class UpdatePhoneRequest extends BasePhoneRequest
{
    public function authorize(): bool
    {
        /** @var Phone|null $phone */
        $phone = $this->route('phone');

        return $phone !== null && ($this->user()?->can('update', $phone) ?? false);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Phone|null $phone */
        $phone = $this->route('phone');

        return array_merge($this->sharedPhoneRules($phone?->id), [
            'images' => ['nullable', 'array', 'max:10'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'mimetypes:image/jpeg,image/png,image/webp', 'max:2048'],
            'remove_image_ids' => ['nullable', 'array'],
            'remove_image_ids.*' => ['integer', 'exists:phone_images,id'],
            'primary_image_id' => ['nullable', 'integer', 'exists:phone_images,id'],
            'primary_new_image_index' => ['nullable', 'integer', 'min:0', 'max:9'],
        ]);
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Phone|null $phone */
            $phone = $this->route('phone');
            if ($phone === null) {
                return;
            }

            /** @var array<int, int|string> $removeIds */
            $removeIds = (array) $this->input('remove_image_ids', []);
            $existingIds = $phone->images()->pluck('id')->all();
            $remainingCount = count(array_diff($existingIds, array_map('intval', $removeIds)));
            $newCount = count($this->file('images', []));

            if (($remainingCount + $newCount) < 2) {
                $validator->errors()->add(
                    'images',
                    'A phone product must keep at least 2 images total.',
                );
            }
        });
    }
}
