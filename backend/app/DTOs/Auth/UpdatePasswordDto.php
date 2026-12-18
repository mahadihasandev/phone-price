<?php

declare(strict_types=1);

namespace App\DTOs\Auth;

final readonly class UpdatePasswordDto
{
    public function __construct(
        public string $currentPassword,
        public string $newPassword,
    ) {}
}
