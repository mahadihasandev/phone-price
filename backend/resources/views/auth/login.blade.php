@extends('layouts.guest')

@section('title', 'Admin Sign In')

@section('content')
    <div class="auth-card">
        <div class="auth-brand">
            <div class="auth-logo">PP</div>
            <div>
                <h1 class="h2">Phone Price Admin</h1>
                <div class="muted">Secure Dashboard Authentication</div>
            </div>
        </div>

        @if (session('status'))
            <div class="alert alert-success" style="margin-bottom: 16px;">
                {{ session('status') }}
            </div>
        @endif

        @if (session('error'))
            <div class="alert alert-error" style="margin-bottom: 16px;">
                {{ session('error') }}
            </div>
        @endif

        @if ($errors->any())
            <div class="alert alert-error" style="margin-bottom: 16px;">
                {{ $errors->first() }}
            </div>
        @endif

        <form method="POST" action="{{ route('admin.login.submit') }}" class="stack-md" novalidate>
            @csrf

            <div class="field">
                <label for="email" class="label">Email Address</label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    value="{{ old('email') }}"
                    class="input"
                    required
                    autofocus
                    autocomplete="email"
                    placeholder="admin@phoneprice.test"
                >
                @error('email')
                    <span class="error-text">{{ $message }}</span>
                @enderror
            </div>

            <div class="field">
                <label for="password" class="label">Password</label>
                <div class="row" style="flex-wrap: nowrap; gap: 8px;">
                    <input
                        id="password"
                        type="password"
                        name="password"
                        class="input"
                        required
                        autocomplete="current-password"
                        placeholder="Enter your password"
                    >
                    <button
                        type="button"
                        id="toggle-password"
                        class="btn btn-outline btn-sm"
                        style="white-space: nowrap;"
                    >
                        Show
                    </button>
                </div>
                @error('password')
                    <span class="error-text">{{ $message }}</span>
                @enderror
            </div>

            <label class="row" style="gap: 8px; cursor: pointer; font-size: 13px;">
                <input type="checkbox" name="remember" value="1" {{ old('remember') ? 'checked' : '' }}>
                <span>Keep me signed in on this device</span>
            </label>

            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 11px;">
                Sign In to Dashboard
            </button>
        </form>

        <div class="muted" style="margin-top: 20px; text-align: center;">
            Protected by rate-limiting, CSRF &amp; session regeneration.
        </div>
    </div>

    <script>
        (function () {
            const btn = document.getElementById('toggle-password');
            const input = document.getElementById('password');
            if (!btn || !input) return;
            btn.addEventListener('click', function () {
                const isHidden = input.type === 'password';
                input.type = isHidden ? 'text' : 'password';
                btn.textContent = isHidden ? 'Hide' : 'Show';
            });
        })();
    </script>
@endsection
