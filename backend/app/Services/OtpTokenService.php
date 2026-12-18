<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Issues and verifies short-lived OTPs keyed by a random UUID token
 * so internal user IDs are never exposed in OTP requests or URLs.
 */
final class OtpTokenService
{
    private const CACHE_PREFIX = 'auth.otp_token.';

    private const TTL_MINUTES = 10;

    /**
     * @return array{token: string, otp: string}
     */
    public function issue(User $user): array
    {
        $token = (string) Str::uuid();
        $otp = (string) random_int(100000, 999999);

        Cache::put(
            self::CACHE_PREFIX.$token,
            [
                'user_uuid' => $user->uuid,
                'otp_hash' => Hash::make($otp),
            ],
            now()->addMinutes(self::TTL_MINUTES),
        );

        return [
            'token' => $token,
            'otp' => $otp,
        ];
    }

    public function verify(string $token, string $otp): ?User
    {
        /** @var array{user_uuid: string, otp_hash: string}|null $payload */
        $payload = Cache::get(self::CACHE_PREFIX.$token);
        if ($payload === null || ! Hash::check($otp, $payload['otp_hash'])) {
            return null;
        }

        Cache::forget(self::CACHE_PREFIX.$token);

        return User::query()->where('uuid', $payload['user_uuid'])->first();
    }
}
