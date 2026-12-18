<?php

declare(strict_types=1);

namespace App\DTOs\Brand;

use Illuminate\Http\UploadedFile;

final readonly class BrandDataDto
{
    public function __construct(
        public string $name,
        public int $sortOrder,
        public bool $isActive,
        public ?UploadedFile $logo = null,
    ) {}
}
