<?php

declare(strict_types=1);

namespace App\Http\Requests\Shop;

use App\DTOs\Shop\ShopDataDto;
use App\Models\Shop;
use Illuminate\Foundation\Http\FormRequest;

final class UpdateShopRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Shop|null $shop */
        $shop = $this->route('shop');

        return $shop !== null && ($this->user()?->can('update', $shop) ?? false);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:40'],
            'location' => ['nullable', 'string', 'max:191'],
            'is_verified' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function toDto(): ShopDataDto
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        return new ShopDataDto(
            name: trim((string) $validated['name']),
            websiteUrl: isset($validated['website_url']) && trim((string) $validated['website_url']) !== ''
                ? trim((string) $validated['website_url'])
                : null,
            phoneNumber: isset($validated['phone_number']) && trim((string) $validated['phone_number']) !== ''
                ? trim((string) $validated['phone_number'])
                : null,
            location: isset($validated['location']) && trim((string) $validated['location']) !== ''
                ? trim((string) $validated['location'])
                : null,
            isVerified: (bool) ($validated['is_verified'] ?? false),
            isActive: (bool) ($validated['is_active'] ?? false),
        );
    }
}
