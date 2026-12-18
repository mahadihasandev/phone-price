@extends('layouts.admin')

@section('title', 'Dashboard')
@section('page-title', 'Dashboard Overview')
@section('page-subtitle', 'Live phone catalog, shop references, and visitor insights')

@section('header-actions')
    <a href="{{ route('admin.shops.index') }}" class="btn btn-outline">Manage Shops</a>
    <a href="{{ route('admin.phones.create') }}" class="btn btn-primary">+ Upload Phone</a>
@endsection

@section('content')
    <section class="kpi-grid" aria-label="Key Metrics">
        <div class="kpi-card">
            <div class="kpi-label">Total Site Visitors</div>
            <div class="kpi-value">{{ number_format($stats->totalVisits) }}</div>
            <div class="kpi-sub">{{ number_format($stats->todayVisits) }} visits today</div>
        </div>

        <div class="kpi-card">
            <div class="kpi-label">Unique Visitors</div>
            <div class="kpi-value">{{ number_format($stats->uniqueVisitors) }}</div>
            <div class="kpi-sub">{{ number_format($stats->todayUniqueVisitors) }} unique today</div>
        </div>

        <div class="kpi-card">
            <div class="kpi-label">Total Phone Products</div>
            <div class="kpi-value">{{ number_format($stats->totalPhones) }}</div>
            <div class="kpi-sub">
                {{ $stats->publishedPhones }} published · {{ $stats->draftPhones }} draft · {{ $stats->outOfStockPhones }} out of stock
            </div>
        </div>

        <div class="kpi-card">
            <div class="kpi-label">Total Product Views</div>
            <div class="kpi-value">{{ number_format($stats->totalProductViews) }}</div>
            <div class="kpi-sub">{{ $stats->totalImages }} images · {{ $stats->totalShops }} active shops</div>
        </div>
    </section>

    <section class="two-col">
        <div class="card stack-md">
            <div class="row-between">
                <div>
                    <h2 class="h2">Most Visited Phones</h2>
                    <div class="muted">Ranked by total product page &amp; API views</div>
                </div>
                <a href="{{ route('admin.analytics') }}" class="btn btn-outline btn-sm">Full Analytics</a>
            </div>

            @if ($stats->mostVisitedPhones->isEmpty())
                <div class="muted" style="padding: 24px 0;">
                    No phone products uploaded yet. <a href="{{ route('admin.phones.create') }}" style="color: var(--primary); font-weight: 600;">Upload your first phone →</a>
                </div>
            @else
                <div class="table-wrap">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Phone</th>
                                <th>Price</th>
                                <th>Shops</th>
                                <th>Visits</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($stats->mostVisitedPhones as $index => $phone)
                                <tr>
                                    <td><strong>{{ $index + 1 }}</strong></td>
                                    <td>
                                        <div class="row" style="flex-wrap: nowrap;">
                                            @if ($phone->primaryImage)
                                                <img src="{{ $phone->primaryImage->url }}" alt="{{ $phone->name }}" class="thumb">
                                            @else
                                                <div class="thumb"></div>
                                            @endif
                                            <div>
                                                <div style="font-weight: 600;">{{ $phone->name }}</div>
                                                <div class="muted">{{ $phone->brand }}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        @if ($phone->discount_price)
                                            <div><strong>{{ $phone->currency }} {{ number_format((float) $phone->discount_price, 2) }}</strong></div>
                                            <div class="muted" style="text-decoration: line-through;">{{ number_format((float) $phone->price, 2) }}</div>
                                        @else
                                            <strong>{{ $phone->currency }} {{ number_format((float) $phone->price, 2) }}</strong>
                                        @endif
                                    </td>
                                    <td><span class="badge badge-blue">{{ $phone->shops_count }} shops</span></td>
                                    <td><strong>{{ number_format($phone->views_count) }}</strong></td>
                                    <td>
                                        <a href="{{ route('admin.phones.show', $phone) }}" class="btn btn-outline btn-sm">View</a>
                                    </td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </div>

        <div class="stack-md">
            <div class="card stack-md">
                <div>
                    <h2 class="h2">7-Day Visitor Traffic</h2>
                    <div class="muted">Daily site &amp; product visits</div>
                </div>

                @php
                    $maxDailyVisits = max(1, $stats->dailyVisits->max('totalVisits') ?? 1);
                @endphp
                <div class="chart-bars">
                    @foreach ($stats->dailyVisits as $day)
                        @php
                            $heightPercent = max(4, (int) round(($day->totalVisits / $maxDailyVisits) * 100));
                        @endphp
                        <div class="chart-col" title="{{ $day->date }}: {{ $day->totalVisits }} visits ({{ $day->uniqueVisitors }} unique)">
                            <span class="muted" style="font-size: 11px;">{{ $day->totalVisits }}</span>
                            <div class="chart-bar" style="height: {{ $heightPercent }}%;"></div>
                            <span class="muted" style="font-size: 11px;">{{ \Carbon\CarbonImmutable::parse($day->date)->format('M d') }}</span>
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="card stack-md">
                <h2 class="h2">Top Brands by Visits</h2>
                @if ($stats->brandBreakdown->isEmpty())
                    <div class="muted">Brand metrics will appear once phones are uploaded.</div>
                @else
                    <div class="stack-sm">
                        @foreach ($stats->brandBreakdown as $brandItem)
                            <div class="row-between" style="padding: 8px 0; border-bottom: 1px solid var(--border);">
                                <div>
                                    <strong>{{ $brandItem->brand }}</strong>
                                    <span class="muted">({{ $brandItem->phonesCount }} phones)</span>
                                </div>
                                <span class="badge badge-slate">{{ number_format($brandItem->totalViews) }} views</span>
                            </div>
                        @endforeach
                    </div>
                @endif
            </div>
        </div>
    </section>
@endsection
