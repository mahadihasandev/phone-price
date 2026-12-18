<?php

declare(strict_types=1);

namespace App\Enums;

enum PhoneCondition: string
{
    case BrandNew = 'brand_new';
    case LikeNew = 'like_new';
    case Refurbished = 'refurbished';
    case Used = 'used';

    public function label(): string
    {
        return match ($this) {
            self::BrandNew => 'Brand New',
            self::LikeNew => 'Like New',
            self::Refurbished => 'Refurbished',
            self::Used => 'Used',
        };
    }
}
