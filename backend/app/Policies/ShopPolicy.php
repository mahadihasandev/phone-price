<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Shop;
use App\Models\User;

final class ShopPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function create(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function update(User $user, Shop $shop): bool
    {
        return $user->canAccessDashboard();
    }

    public function delete(User $user, Shop $shop): bool
    {
        return $user->isAdmin();
    }
}
