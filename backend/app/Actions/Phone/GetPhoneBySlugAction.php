<?php

declare(strict_types=1);

namespace App\Actions\Phone;

use App\Models\Phone;

final class GetPhoneBySlugAction
{
    public function execute(string $slug, bool $publishedOnly = true): Phone
    {
        $query = Phone::query()
            ->with([
                'images',
                'shops' => static fn ($shopQuery) => $shopQuery->where('is_active', true),
                'creator:id,name',
            ])
            ->where('slug', $slug);

        if ($publishedOnly) {
            $query->published();
        }

        return $query->firstOrFail();
    }
}
