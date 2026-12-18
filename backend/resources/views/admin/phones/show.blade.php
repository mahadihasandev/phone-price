@extends('layouts.admin')

@section('title', $phone->name)
@section('page-title', $phone->name)
@section('page-subtitle', "{$phone->brand} · {$phone->views_count} visits · {$phone->images->count()} images · {$phone->shops->count()} shop references")

@section('header-actions')
    <a href="{{ route('storefront.phones.show', $phone->slug) }}" target="_blank" rel="noopener" class="btn btn-outline">Storefront View ↗</a>
    <a href="{{ route('admin.phones.edit', $phone) }}" class="btn btn-primary">Edit Phone</a>
@endsection

@section('content')
    <div class="two-col">
        <div class="stack-md">
            <div class="card stack-md">
                <h2 class="h2">Product Gallery ({{ $phone->images->count() }} Images)</h2>
                <div class="gallery-grid">
                    @foreach ($phone->images as $img)
                        <div class="gallery-item">
                            <img src="{{ $img->url }}" alt="{{ $img->alt_text ?? $phone->name }}">
                            <div class="row-between">
                                <span class="muted">#{{ $img->sort_order + 1 }}</span>
                                @if ($img->is_primary)
                                    <span class="badge badge-blue">Primary</span>
                                @endif
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="card stack-md">
                <h2 class="h2">Descriptive Specification</h2>
                <div style="white-space: pre-line; font-size: 14px;">{{ $phone->detailed_specification }}</div>
            </div>
        </div>

        <div class="stack-md">
            <div class="card stack-sm">
                <div class="row-between">
                    <h2 class="h2">Pricing &amp; Status</h2>
                    <span class="badge badge-{{ $phone->status->badgeColor() }}">{{ $phone->status->label() }}</span>
                </div>
                <div style="font-size: 24px; font-weight: 700;">
                    {{ $phone->currency }} {{ number_format((float) $phone->effectivePrice(), 2) }}
                    @if ($phone->discount_price)
                        <span class="muted" style="font-size: 14px; text-decoration: line-through;">
                            {{ number_format((float) $phone->price, 2) }}
                        </span>
                    @endif
                </div>
                <div class="muted">
                    Condition: <strong>{{ $phone->condition->label() }}</strong> · Stock: <strong>{{ $phone->stock_quantity }}</strong>
                    @if ($phone->sku) · SKU: <strong>{{ $phone->sku }}</strong> @endif
                </div>
                <hr style="border: 0; border-top: 1px solid var(--border); margin: 6px 0;">
                <div class="label">Small Specification</div>
                <div style="font-size: 14px;">{{ $phone->short_specification }}</div>
                <div class="stack-sm" style="margin-top: 8px; font-size: 13px;">
                    @if ($phone->ram)<div><strong>RAM:</strong> {{ $phone->ram }}</div>@endif
                    @if ($phone->storage)<div><strong>Storage:</strong> {{ $phone->storage }}</div>@endif
                    @if ($phone->display)<div><strong>Display:</strong> {{ $phone->display }}</div>@endif
                    @if ($phone->processor)<div><strong>Processor:</strong> {{ $phone->processor }}</div>@endif
                    @if ($phone->camera)<div><strong>Camera:</strong> {{ $phone->camera }}</div>@endif
                    @if ($phone->battery)<div><strong>Battery:</strong> {{ $phone->battery }}</div>@endif
                </div>
            </div>

            <div class="card stack-md">
                <h2 class="h2">Shop References ({{ $phone->shops->count() }})</h2>
                <div class="stack-sm">
                    @foreach ($phone->shops as $shop)
                        <div class="shop-row stack-sm">
                            <div class="row-between">
                                <strong>{{ $shop->name }}</strong>
                                <span class="badge {{ $shop->pivot->in_stock ? 'badge-emerald' : 'badge-rose' }}">
                                    {{ $shop->pivot->in_stock ? 'In Stock' : 'Out of Stock' }}
                                </span>
                            </div>
                            <div class="muted">
                                Price: <strong>{{ $phone->currency }} {{ number_format((float) ($shop->pivot->shop_price ?? $phone->effectivePrice()), 2) }}</strong>
                                @if ($shop->location) · {{ $shop->location }} @endif
                            </div>
                            @if ($shop->pivot->notes)
                                <div class="muted">{{ $shop->pivot->notes }}</div>
                            @endif
                            @if ($shop->pivot->product_url)
                                <div>
                                    <a href="{{ $shop->pivot->product_url }}" target="_blank" rel="noopener" style="color: var(--primary); font-size: 13px; font-weight: 600;">
                                        Open Shop Listing ↗
                                    </a>
                                </div>
                            @endif
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>
@endsection
