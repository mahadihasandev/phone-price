<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $phone->name }} — Phone Price</title>
    <link rel="stylesheet" href="{{ asset('css/app.css') }}">
</head>
<body>
    <header class="store-nav">
        <div class="row-between" style="max-width: 1200px; margin: 0 auto;">
            <a href="{{ route('storefront.index') }}" class="row">
                <div class="auth-logo" style="width: 36px; height: 36px; font-size: 15px;">PP</div>
                <strong>← Back to Catalog</strong>
            </a>
            <span class="muted">{{ number_format($phone->views_count) }} total views</span>
        </div>
    </header>

    <main class="store-container stack-lg">
        <div class="two-col">
            <div class="card stack-md">
                <div class="gallery-grid">
                    @foreach ($phone->images as $img)
                        <div class="gallery-item">
                            <img src="{{ $img->url }}" alt="{{ $img->alt_text ?? $phone->name }}" style="height: 200px;">
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="stack-md">
                <div class="card stack-sm">
                    <span class="badge badge-slate" style="align-self: flex-start;">{{ $phone->brand }}</span>
                    <h1 class="h1">{{ $phone->name }}</h1>
                    <div style="font-size: 26px; font-weight: 700; color: var(--primary);">
                        {{ $phone->currency }} {{ number_format((float) $phone->effectivePrice(), 2) }}
                        @if ($phone->discount_price)
                            <span class="muted" style="font-size: 15px; text-decoration: line-through;">
                                {{ number_format((float) $phone->price, 2) }}
                            </span>
                        @endif
                    </div>
                    <p style="margin: 4px 0;">{{ $phone->short_specification }}</p>
                    <div class="stack-sm" style="font-size: 14px;">
                        @if ($phone->ram)<div><strong>RAM:</strong> {{ $phone->ram }}</div>@endif
                        @if ($phone->storage)<div><strong>Storage:</strong> {{ $phone->storage }}</div>@endif
                        @if ($phone->display)<div><strong>Display:</strong> {{ $phone->display }}</div>@endif
                        @if ($phone->processor)<div><strong>Processor:</strong> {{ $phone->processor }}</div>@endif
                        @if ($phone->camera)<div><strong>Camera:</strong> {{ $phone->camera }}</div>@endif
                        @if ($phone->battery)<div><strong>Battery:</strong> {{ $phone->battery }}</div>@endif
                    </div>
                </div>

                <div class="card stack-md">
                    <h2 class="h2">Available at Shops ({{ $phone->shops->count() }})</h2>
                    @foreach ($phone->shops as $shop)
                        <div class="shop-row row-between">
                            <div>
                                <strong>{{ $shop->name }}</strong>
                                @if ($shop->location)
                                    <div class="muted">{{ $shop->location }}</div>
                                @endif
                            </div>
                            <div class="row">
                                <strong>{{ $phone->currency }} {{ number_format((float) ($shop->pivot->shop_price ?? $phone->effectivePrice()), 2) }}</strong>
                                @if ($shop->pivot->product_url)
                                    <a href="{{ $shop->pivot->product_url }}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Visit Shop ↗</a>
                                @endif
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>

        <div class="card stack-md">
            <h2 class="h2">Descriptive Specification</h2>
            <div style="white-space: pre-line; font-size: 15px;">{{ $phone->detailed_specification }}</div>
        </div>
    </main>
</body>
</html>
