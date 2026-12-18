<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@phoneprice.test'],
            [
                'name' => 'Admin Manager',
                'password' => Hash::make('Admin@12345'),
                'role' => UserRole::Admin,
                'email_verified_at' => now(),
            ],
        );

        User::query()
            ->whereNull('uuid')
            ->get()
            ->each(static function (User $user): void {
                $user->uuid = (string) Str::uuid();
                $user->save();
            });
    }
}
