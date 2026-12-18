<?php

declare(strict_types=1);

namespace App\Http\Requests\Phone;

use App\DTOs\Phone\PhoneFilterDto;
use App\Enums\PhoneStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class PhoneFilterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:120'],
            'brand' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(PhoneStatus::class)],
            'featured' => ['nullable', 'boolean'],
            'collection' => ['nullable', Rule::in(['value', 'budget', 'reasonable'])],
            'sort' => ['nullable', Rule::in(['latest', 'most_visited', 'price_asc', 'price_desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ];
    }

    public function toDto(): PhoneFilterDto
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $search = isset($validated['search']) ? trim((string) $validated['search']) : null;
        $brand = isset($validated['brand']) ? trim((string) $validated['brand']) : null;
        $status = isset($validated['status']) && $validated['status'] !== ''
            ? PhoneStatus::from((string) $validated['status'])
            : null;
        $featured = array_key_exists('featured', $validated) && $validated['featured'] !== null
            ? (bool) $validated['featured']
            : null;
        $collection = isset($validated['collection']) && $validated['collection'] !== ''
            ? (string) $validated['collection']
            : null;

        return new PhoneFilterDto(
            search: $search === '' ? null : $search,
            brand: $brand === '' ? null : $brand,
            status: $status,
            featured: $featured,
            collection: $collection,
            sort: (string) ($validated['sort'] ?? 'latest'),
            perPage: (int) ($validated['per_page'] ?? 12),
        );
    }
}
