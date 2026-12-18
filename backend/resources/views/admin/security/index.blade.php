@extends('layouts.admin')

@section('title', 'Account Security')
@section('page-title', 'Account Security')
@section('page-subtitle', 'Update your administrator password and inspect session status')

@section('content')
    <div class="two-col">
        <div class="card stack-md">
            <h2 class="h2">Change Password</h2>
            <form method="POST" action="{{ route('admin.security.password') }}" class="stack-md">
                @csrf
                @method('PUT')

                <div class="field">
                    <label class="label" for="current_password">Current Password *</label>
                    <input id="current_password" name="current_password" type="password" class="input" required autocomplete="current-password">
                </div>

                <div class="field">
                    <label class="label" for="new_password">New Password *</label>
                    <input id="new_password" name="password" type="password" class="input" required autocomplete="new-password" placeholder="Min 8 chars, mixed case & numbers">
                </div>

                <div class="field">
                    <label class="label" for="password_confirmation">Confirm New Password *</label>
                    <input id="password_confirmation" name="password_confirmation" type="password" class="input" required autocomplete="new-password">
                </div>

                <div>
                    <button type="submit" class="btn btn-primary">Update Password</button>
                </div>
            </form>
        </div>

        <div class="card stack-sm" style="align-self: start;">
            <h2 class="h2">Session Summary</h2>
            <div><strong>UUID:</strong> <code>{{ ($targetUser ?? auth()->user())->uuid }}</code></div>
            <div><strong>Account:</strong> {{ ($targetUser ?? auth()->user())->name }}</div>
            <div><strong>Email:</strong> {{ ($targetUser ?? auth()->user())->email }}</div>
            <div><strong>Role:</strong> {{ ($targetUser ?? auth()->user())->role->label() }}</div>
            <div><strong>Verified:</strong> {{ ($targetUser ?? auth()->user())->email_verified_at?->toDateTimeString() ?? 'Unverified' }}</div>
            <div><strong>Last Login:</strong> {{ ($targetUser ?? auth()->user())->last_login_at?->diffForHumans() ?? 'Current session' }}</div>
        </div>
    </div>
@endsection
