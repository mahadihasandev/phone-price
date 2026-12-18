<?php

declare(strict_types=1);

namespace App\Actions\Auth;

use App\DTOs\Auth\LoginCredentialsDto;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class AuthenticateAdminAction
{
    private const MAX_ATTEMPTS = 5;

    private const DECAY_SECONDS = 60;

    /**
     * @throws ValidationException
     */
    public function execute(LoginCredentialsDto $credentials): User
    {
        $throttleKey = $this->throttleKey($credentials->email, $credentials->ipAddress);

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            throw ValidationException::withMessages([
                'email' => "Too many login attempts. Please try again in {$seconds} seconds.",
            ]);
        }

        /** @var User|null $user */
        $user = User::query()
            ->select(['id', 'uuid', 'name', 'email', 'password', 'role', 'email_verified_at', 'last_login_at'])
            ->where('email', $credentials->email)
            ->first();

        if ($user === null || ! Hash::check($credentials->password, $user->password)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            throw ValidationException::withMessages([
                'email' => 'Invalid email or password.',
            ]);
        }

        if ($user->email_verified_at === null) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            throw ValidationException::withMessages([
                'email' => 'Please verify your email address before signing in.',
            ]);
        }

        if (! $user->canAccessDashboard()) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            throw ValidationException::withMessages([
                'email' => 'Your account does not have dashboard access.',
            ]);
        }

        RateLimiter::clear($throttleKey);

        Auth::login($user, $credentials->remember);
        $user->forceFill(['last_login_at' => now()])->save();

        return $user;
    }

    private function throttleKey(string $email, string $ipAddress): string
    {
        return Str::transliterate($email.'|'.$ipAddress);
    }
}
