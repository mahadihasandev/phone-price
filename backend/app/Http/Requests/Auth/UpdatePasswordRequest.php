<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use App\DTOs\Auth\UpdatePasswordDto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

final class UpdatePasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canAccessDashboard() ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'current_password' => ['required', 'string'],
            'password' => [
                'required',
                'string',
                'confirmed',
                Password::min(8)->mixedCase()->numbers(),
            ],
        ];
    }

    public function toDto(): UpdatePasswordDto
    {
        /** @var array{current_password: string, password: string} $validated */
        $validated = $this->validated();

        return new UpdatePasswordDto(
            currentPassword: $validated['current_password'],
            newPassword: $validated['password'],
        );
    }
}
