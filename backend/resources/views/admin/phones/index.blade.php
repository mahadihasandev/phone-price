@extends('layouts.admin')

@section('title', 'Phones Catalog')
@section('page-title', 'Phones Catalog')
@section('page-subtitle', 'Manage phone prices, specifications, multi-image galleries, and shop references')

@section('header-actions')
    <a href="{{ route('admin.phones.create') }}" class="btn btn-primary">+ Upload Phone</a>
@endsection

@section('content')
    <div class="card">
        <form method="GET" action="{{ route('admin.phones.index') }}" class="row" style="justify-content: space-between;">
            <div class="row" style="flex: 1;">
                <input
                    type="text"
                    name="search"
                    value="{{ $filter->search }}"
                    class="input"
                    style="max-width: 260px;"
                    placeholder="Search name, brand, SKU..."
                >
                <select name="brand" class="select" style="max-width: 170px;">
                    <option value="">All Brands</option>
                    @foreach ($brands as $brand)
                        <option value="{{ $brand }}" {{ $filter->brand === $brand ? 'selected' : '' }}>{{ $brand }}</option>
                    @endforeach
                </select>
                <select name="status" class="select" style="max-width: 170px;">
                    <option value="">All Statuses</option>
                    @foreach ($statuses as $status)
                        <option value="{{ $status->value }}" {{ $filter->status === $status ? 'selected' : '' }}>
                            {{ $status->label() }}
                        </option>
                    @endforeach
                </select>
                <select name="sort" class="select" style="max-width: 180px;">
                    <option value="latest" {{ $filter->sort === 'latest' ? 'selected' : '' }}>Newest First</option>
                    <option value="most_visited" {{ $filter->sort === 'most_visited' ? 'selected' : '' }}>Most Visited</option>
                    <option value="price_asc" {{ $filter->sort === 'price_asc' ? 'selected' : '' }}>Price: Low to High</option>
                    <option value="price_desc" {{ $filter->sort === 'price_desc' ? 'selected' : '' }}>Price: High to Low</option>
                </select>
            </div>
            <div class="row">
                <button type="submit" class="btn btn-primary">Filter</button>
                <a href="{{ route('admin.phones.index') }}" class="btn btn-outline">Reset</a>
            </div>
        </form>
    </div>

    <div class="card">
        @if ($phones->isEmpty())
            <div style="text-align: center; padding: 36px 16px;" class="stack-md">
                <div class="h2">No phones found</div>
                <div class="muted">Upload a new phone with at least 2 images and shop references.</div>
                <div>
                    <a href="{{ route('admin.phones.create') }}" class="btn btn-primary">+ Upload First Phone</a>
                </div>
            </div>
        @else
            <div class="table-wrap">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Phone</th>
                            <th>Specs</th>
                            <th>Price</th>
                            <th>Images</th>
                            <th>Shops</th>
                            <th>Status</th>
                            <th>Visits</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($phones as $phone)
                            <tr>
                                <td>
                                    <div class="row" style="flex-wrap: nowrap;">
                                        @if ($phone->primaryImage)
                                            <img src="{{ $phone->primaryImage->url }}" alt="{{ $phone->name }}" class="thumb">
                                        @else
                                            <div class="thumb"></div>
                                        @endif
                                        <div>
                                            <div style="font-weight: 600;">
                                                {{ $phone->name }}
                                                @if ($phone->is_featured)
                                                    <span class="badge badge-blue">Featured</span>
                                                @endif
                                            </div>
                                            <div class="muted">{{ $phone->brand }} @if($phone->sku)· {{ $phone->sku }}@endif</div>
                                        </div>
                                    </div>
                                </td>
                                <td style="max-width: 240px;">
                                    <div style="font-size: 13px;">{{ \Illuminate\Support\Str::limit($phone->short_specification, 65) }}</div>
                                    <div class="muted">
                                        {{ collect([$phone->ram, $phone->storage])->filter()->implode(' / ') }}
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
                                <td><span class="badge badge-slate">{{ $phone->images_count }} imgs</span></td>
                                <td><span class="badge badge-blue">{{ $phone->shops_count }} shops</span></td>
                                <td>
                                    <span class="badge badge-{{ $phone->status->badgeColor() }}">
                                        {{ $phone->status->label() }}
                                    </span>
                                </td>
                                <td><strong>{{ number_format($phone->views_count) }}</strong></td>
                                <td>
                                    <div class="row" style="gap: 6px; flex-wrap: nowrap;">
                                        <a href="{{ route('admin.phones.show', $phone) }}" class="btn btn-outline btn-sm">View</a>
                                        <a href="{{ route('admin.phones.edit', $phone) }}" class="btn btn-outline btn-sm">Edit</a>
                                        <form method="POST" action="{{ route('admin.phones.destroy', $phone) }}" onsubmit="return confirm('Delete this phone and all its images?');">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>

            <div style="margin-top: 16px;">
                {{ $phones->links() }}
            </div>
        @endif
    </div>
@endsection
