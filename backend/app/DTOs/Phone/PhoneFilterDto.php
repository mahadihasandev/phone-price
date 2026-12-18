<?php

declare(strict_types=1);

namespace App\DTOs\Phone;

use App\Enums\PhoneStatus;

final readonly class PhoneFilterDto
{
    public function __construct(
        public ?string $search = null,
        public ?string $brand = null,
        public ?PhoneStatus $status = null,
        public ?bool $featured = null,
        public ?string $collection = null,
        public string $sort = 'latest',
        public int $perPage = 12,
    ) {}
}
