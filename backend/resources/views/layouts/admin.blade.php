<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Dashboard') — {{ config('app.name', 'Phone Price') }} Admin</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <div class="admin-shell">
        <aside class="sidebar">
            <div>
                <div class="sidebar-brand">
                    <div class="auth-logo">PP</div>
                    <div>
                        <div class="sidebar-brand-title">Phone Price</div>
                        <div class="sidebar-brand-sub">Admin Console</div>
                    </div>
                </div>

                <nav class="nav-list" aria-label="Admin Navigation">
                    <a href="{{ route('admin.dashboard') }}" class="nav-link {{ request()->routeIs('admin.dashboard*') ? 'active' : '' }}">
                        <span>Dashboard</span>
                    </a>
                    <a href="{{ route('admin.phones.index') }}" class="nav-link {{ request()->routeIs('admin.phones.index', 'admin.phones.show', 'admin.phones.edit') ? 'active' : '' }}">
                        <span>Phones Catalog</span>
                    </a>
                    <a href="{{ route('admin.phones.create') }}" class="nav-link {{ request()->routeIs('admin.phones.create') ? 'active' : '' }}">
                        <span>+ Upload Phone</span>
                    </a>
                    <a href="{{ route('admin.brands.index') }}" class="nav-link {{ request()->routeIs('admin.brands.*') ? 'active' : '' }}">
                        <span>Brands</span>
                    </a>
                    <a href="{{ route('admin.shops.index') }}" class="nav-link {{ request()->routeIs('admin.shops.*') ? 'active' : '' }}">
                        <span>Shop References</span>
                    </a>
                    <a href="{{ route('admin.analytics') }}" class="nav-link {{ request()->routeIs('admin.analytics') ? 'active' : '' }}">
                        <span>Visitor Analytics</span>
                    </a>
                    <a href="{{ route('admin.users.edit', auth()->user()->uuid) }}" class="nav-link {{ request()->routeIs('admin.security*', 'admin.users.edit') ? 'active' : '' }}">
                        <span>Account Security</span>
                    </a>
                    <a href="{{ route('storefront.index') }}" class="nav-link" target="_blank" rel="noopener">
                        <span>Storefront Preview ↗</span>
                    </a>
                </nav>
            </div>

            <div class="sidebar-footer stack-sm">
                <div>
                    <div style="color: #fff; font-size: 13px; font-weight: 600;">{{ auth()->user()->name }}</div>
                    <div class="sidebar-brand-sub">{{ auth()->user()->role->label() }}</div>
                </div>
                <form method="POST" action="{{ route('admin.logout') }}">
                    @csrf
                    <button type="submit" class="btn btn-outline btn-sm" style="width: 100%; background: rgba(255,255,255,0.08); color: #fff; border-color: rgba(255,255,255,0.15);">
                        Sign Out
                    </button>
                </form>
            </div>
        </aside>

        <div class="main-area">
            <header class="topbar">
                <div>
                    <h1 class="h2">@yield('page-title', 'Dashboard')</h1>
                    @hasSection('page-subtitle')
                        <div class="muted">@yield('page-subtitle')</div>
                    @endif
                </div>
                <div class="row">
                    @yield('header-actions')
                </div>
            </header>

            <main class="page-content stack-lg">
                @if (session('file_error_message'))
                    <div id="toast" class="alert alert-error" role="alert" style="position: fixed; top: 20px; right: 20px; z-index: 9999; opacity: 0; transition: opacity 0.3s ease;">
                        {{ session('file_error_message') }}
                    </div>
                @endif

                @if (session('status'))
                    <div class="alert alert-success" role="status">
                        {{ session('status') }}
                    </div>
                @endif

                @if (session('error'))
                    <div class="alert alert-error" role="alert">
                        {{ session('error') }}
                    </div>
                @endif

                @if ($errors->any())
                    <div class="alert alert-error" role="alert">
                        <strong>Please fix the following issues:</strong>
                        <ul style="margin: 6px 0 0 18px; padding: 0;">
                            @foreach ($errors->all() as $error)
                                <li>{{ $error }}</li>
                            @endforeach
                        </ul>
                    </div>
                @endif

                @yield('content')
            </main>
        </div>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function () {
            var toast = document.getElementById('toast');
            if (toast) {
                setTimeout(function () {
                    toast.style.opacity = '1';
                }, 100);
                setTimeout(function () {
                    toast.style.opacity = '0';
                    setTimeout(function () {
                        toast.remove();
                    }, 300);
                }, 4000);
            }
        });
    </script>
    @stack('scripts')
</body>
</html>
