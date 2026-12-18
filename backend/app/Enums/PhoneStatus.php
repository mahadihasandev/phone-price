<?php

declare(strict_types=1);

namespace App\Enums;

enum PhoneStatus: string
{
    case Draft = 'draft';
    case Published = 'published';
    case OutOfStock = 'out_of_stock';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Published => 'Published',
            self::OutOfStock => 'Out of Stock',
            self::Archived => 'Archived',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::Draft => 'amber',
            self::Published => 'emerald',
            self::OutOfStock => 'rose',
            self::Archived => 'slate',
        };
    }
}
