<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Admin;

use App\Actions\Auth\UpdateAdminPasswordAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UpdatePasswordRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

final class SecurityController extends Controller
{
    public function show(): View
    {
        return view('admin.security.index', [
            'targetUser' => auth()->user(),
        ]);
    }

    public function editUser(User $user): View
    {
        /** @var User|null $current */
        $current = auth()->user();
        if ($current === null || (! $current->isAdmin() && $current->uuid !== $user->uuid)) {
            abort(Response::HTTP_FORBIDDEN);
        }

        return view('admin.security.index', [
            'targetUser' => $user,
        ]);
    }

    public function updatePassword(
        UpdatePasswordRequest $request,
        UpdateAdminPasswordAction $updatePassword,
    ): RedirectResponse {
        try {
            /** @var User $user */
            $user = $request->user();
            $updatePassword->execute($user, $request->toDto());

            return redirect()
                ->route('admin.security')
                ->with('status', 'Password updated successfully.');
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('Password update failed: '.$e->getMessage(), ['exception' => $e]);

            return back()->with('error', 'Something went wrong while updating your password. Please try again.');
        }
    }
}
