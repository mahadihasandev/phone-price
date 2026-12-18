@extends('layouts.admin')

@section('title', 'Visitor Analytics')
@section('page-title', 'Visitor & Product Visit Analytics')
@section('page-subtitle', 'Track total visitors, unique visitors, most visited phones, and recent traffic')

@section('content')
    <section class="kpi-grid">
        <div class="kpi-card">
            <div class="kpi-label">All-Time Visits</div>
            <div class="kpi-value">{{ number_format($stats->totalVisits) }}</div>
            <div class="kpi-sub">{{ number_format($stats->todayVisits) }} today</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">All-Time Unique Visitors</div>
            <div class="kpi-value">{{ number_format($stats->uniqueVisitors) }}</div>
            <div class="kpi-sub">{{ number_format($stats->todayUniqueVisitors) }} unique today</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-label">Product Page Views</div>
            <div class="kpi-value">{{ number_format($stats->totalProductViews) }}</div>
            <div class="kpi-sub">Across {{ $stats->totalPhones }} products</div>
        </div>
    </section>

    <div class="two-col">
        <div class="card stack-md">
            <h2 class="h2">Most Visited Phones Leaderboard</h2>
            @if ($stats->mostVisitedPhones->isEmpty())
                <div class="muted">No product visits recorded yet.</div>
            @else
                <div class="table-wrap">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Phone</th>
                                <th>Brand</th>
                                <th>Views</th>
                                <th>Share</th>
                            </tr>
                        </thead>
                        <tbody>
                            @php
                                $totalViews = max(1, $stats->totalProductViews);
                            @endphp
                            @foreach ($stats->mostVisitedPhones as $idx => $phone)
                                @php
                                    $share = round(($phone->views_count / $totalViews) * 100, 1);
                                @endphp
                                <tr>
                                    <td><strong>#{{ $idx + 1 }}</strong></td>
                                    <td>
                                        <a href="{{ route('admin.phones.show', $phone) }}" style="font-weight: 600; color: var(--primary);">
                                            {{ $phone->name }}
                                        </a>
                                    </td>
                                    <td>{{ $phone->brand }}</td>
                                    <td><strong>{{ number_format($phone->views_count) }}</strong></td>
                                    <td><span class="badge badge-blue">{{ $share }}%</span></td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </div>

        <div class="card stack-md">
            <h2 class="h2">Daily Traffic (Last 7 Days)</h2>
            <div class="table-wrap">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Total Visits</th>
                            <th>Unique Visitors</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($stats->dailyVisits->reverse() as $day)
                            <tr>
                                <td>{{ $day->date }}</td>
                                <td><strong>{{ number_format($day->totalVisits) }}</strong></td>
                                <td>{{ number_format($day->uniqueVisitors) }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <div class="card stack-md">
        <h2 class="h2">Recent Visitor Hits</h2>
        @if ($stats->recentVisits->isEmpty())
            <div class="muted">No visitor hits recorded yet. Visit the <a href="{{ route('storefront.index') }}" style="color: var(--primary);">Storefront Preview</a> to generate live traffic.</div>
        @else
            <div class="table-wrap">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Time (UTC)</th>
                            <th>Path</th>
                            <th>Phone Visited</th>
                            <th>Visitor IP</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($stats->recentVisits as $visit)
                            <tr>
                                <td class="muted">{{ $visit->created_at?->format('Y-m-d H:i:s') }}</td>
                                <td><code>{{ $visit->path }}</code></td>
                                <td>
                                    @if ($visit->phone)
                                        <a href="{{ route('admin.phones.show', $visit->phone) }}" style="color: var(--primary); font-weight: 600;">
                                            {{ $visit->phone->brand }} {{ $visit->phone->name }}
                                        </a>
                                    @else
                                        <span class="muted">Catalog / General</span>
                                    @endif
                                </td>
                                <td class="muted">{{ $visit->ip_address ?? '—' }}</td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>
@endsection
