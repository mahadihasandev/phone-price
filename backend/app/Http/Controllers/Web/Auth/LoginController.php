<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web\Auth;

use App\Actions\Auth\AuthenticateAdminAction;
use App\Actions\Auth\LogoutAdminAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class LoginController extends Controller
{
    public function showLoginForm(): View
    {
        return view('auth.login');
    }

    public function login(LoginRequest $request, AuthenticateAdminAction $authenticate): RedirectResponse
    {
        try {
            $authenticate->execute($request->toDto());
            $request->session()->regenerate();

            return redirect()->intended(route('admin.dashboard'));
        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            Log::error('Admin login error: '.$e->getMessage(), ['exception' => $e]);

            return back()
                ->withInput($request->only('email', 'remember'))
                ->with('error', 'Something went wrong. Please try again.');
        }
    }

    public function logout(Request $request, LogoutAdminAction $logout): RedirectResponse
    {
        $logout->execute($request);

        return redirect()->route('admin.login')->with('status', 'You have been signed out securely.');
    }
}
