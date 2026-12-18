<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Phone Price Catalog — Storefront</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <header class="store-nav">
        <div class="row-between" style="max-width: 1200px; margin: 0 auto;">
            <a href="{{ route('storefront.index') }}" class="row">
                <div class="auth-logo" style="width: 36px; height: 36px; font-size: 15px;">PP</div>
                <strong>Phone Price Storefront</strong>
            </a>
            <div class="row">
                <a href="{{ auth()->check() ? route('admin.dashboard') : route('admin.login') }}" class="btn btn-outline btn-sm">
                    {{ auth()->check() ? 'Admin Dashboard' : 'Admin Login' }}
                </a>
            </div>
        </div>
    </header>

    <main class="store-container stack-lg">
        <div class="card">
            <form method="GET" action="{{ route('storefront.index') }}" class="row" style="justify-content: space-between;">
                <div class="row" style="flex: 1;">
                    <input type="text" name="search" value="{{ $filter->search }}" class="input" style="max-width: 280px;" placeholder="Search phones or brands...">
                    <select name="brand" class="select" style="max-width: 180px;">
                        <option value="">All Brands</option>
                        @foreach ($brands as $brand)
                            <option value="{{ $brand }}" {{ $filter->brand === $brand ? 'selected' : '' }}>{{ $brand }}</option>
                        @endforeach
                    </select>
                    <select name="sort" class="select" style="max-width: 180px;">
                        <option value="latest" {{ $filter->sort === 'latest' ? 'selected' : '' }}>Newest</option>
                        <option value="most_visited" {{ $filter->sort === 'most_visited' ? 'selected' : '' }}>Most Visited</option>
                        <option value="price_asc" {{ $filter->sort === 'price_asc' ? 'selected' : '' }}>Price: Low to High</option>
                        <option value="price_desc" {{ $filter->sort === 'price_desc' ? 'selected' : '' }}>Price: High to Low</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">Search</button>
            </form>
        </div>

        @if ($phones->isEmpty())
            <div class="card" style="text-align: center; padding: 48px 20px;">
                <h2 class="h2">No published phones yet</h2>
                <p class="muted">Sign in to the admin dashboard to upload phones with specifications, images, and shop references.</p>
            </div>
        @else
            <div class="product-grid">
                @foreach ($phones as $phone)
                    <a href="{{ route('storefront.phones.show', $phone->slug) }}" class="product-card">
                        @if ($phone->primaryImage)
                            <img src="{{ $phone->primaryImage->url }}" alt="{{ $phone->name }}">
                        @else
                            <div style="height: 210px; background: var(--surface-alt);"></div>
                        @endif
                        <div style="padding: 16px;" class="stack-sm">
                            <div class="row-between">
                                <span class="badge badge-slate">{{ $phone->brand }}</span>
                                <span class="muted">{{ number_format($phone->views_count) }} views</span>
                            </div>
                            <h2 class="h3">{{ $phone->name }}</h2>
                            <div class="muted">{{ \Illuminate\Support\Str::limit($phone->short_specification, 80) }}</div>
                            <div class="row-between" style="margin-top: auto; padding-top: 8px;">
                                <strong>{{ $phone->currency }} {{ number_format((float) $phone->effectivePrice(), 2) }}</strong>
                                <span class="badge badge-blue">{{ $phone->shops_count }} shops</span>
                            </div>
                        </div>
                    </a>
                @endforeach
            </div>

            <div>{{ $phones->links() }}</div>
        @endif
    </main>
</body>
</html>
