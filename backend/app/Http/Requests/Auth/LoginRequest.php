<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use App\DTOs\Auth\LoginCredentialsDto;
use Illuminate\Foundation\Http\FormRequest;

final class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email:rfc', 'max:191'],
            'password' => ['required', 'string', 'min:6', 'max:255'],
            'remember' => ['nullable', 'boolean'],
        ];
    }

    public function toDto(): LoginCredentialsDto
    {
        /** @var array{email: string, password: string, remember?: bool} $validated */
        $validated = $this->validated();

        return new LoginCredentialsDto(
            email: strtolower(trim($validated['email'])),
            password: $validated['password'],
            remember: (bool) ($validated['remember'] ?? false),
            ipAddress: (string) ($this->ip() ?? '127.0.0.1'),
        );
    }
}
