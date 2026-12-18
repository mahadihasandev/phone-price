<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Phone;
use App\Models\User;

final class PhonePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function view(User $user, Phone $phone): bool
    {
        return $user->canAccessDashboard();
    }

    public function create(User $user): bool
    {
        return $user->canAccessDashboard();
    }

    public function update(User $user, Phone $phone): bool
    {
        return $user->canAccessDashboard();
    }

    public function delete(User $user, Phone $phone): bool
    {
        return $user->isAdmin() || $phone->created_by === $user->id;
    }
}
