<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Brand;
use App\Models\User;

final class BrandPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function create(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function update(User $user, Brand $brand): bool
    {
        return $user->canAccessDashboard();
    }

    public function delete(User $user, Brand $brand): bool
    {
        return $user->isAdmin();
    }
}
