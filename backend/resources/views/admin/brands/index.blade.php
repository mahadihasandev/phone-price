@extends('layouts.admin')

@section('title', 'Brands')
@section('page-title', 'Phone Brands')
@section('page-subtitle', 'Manage phone brands used for product uploads and mobile app drawer navigation')

@section('content')
    <div class="two-col">
        <div class="card stack-md">
            <h2 class="h2">Registered Brands ({{ $brands->total() }})</h2>

            @if ($brands->isEmpty())
                <div class="muted">No brands created yet. Add your first brand on the right.</div>
            @else
                <div class="table-wrap">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Brand</th>
                                <th>Order</th>
                                <th>Phones</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($brands as $brand)
                                <tr>
                                    <td>
                                        <div class="row" style="gap: 10px;">
                                            @if ($brand->logo_url)
                                                <img src="{{ $brand->logo_url }}" alt="{{ $brand->name }}" class="thumb" style="width: 36px; height: 36px;">
                                            @endif
                                            <div>
                                                <strong>{{ $brand->name }}</strong>
                                                <div class="muted">{{ $brand->slug }}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>#{{ $brand->sort_order }}</td>
                                    <td><span class="badge badge-slate">{{ $brand->phones_count }} phones</span></td>
                                    <td>
                                        <span class="badge {{ $brand->is_active ? 'badge-emerald' : 'badge-rose' }}">
                                            {{ $brand->is_active ? 'Active' : 'Hidden' }}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="row" style="gap: 6px; flex-wrap: nowrap;">
                                            <form method="POST" action="{{ route('admin.brands.update', $brand) }}">
                                                @csrf
                                                @method('PUT')
                                                <input type="hidden" name="name" value="{{ $brand->name }}">
                                                <input type="hidden" name="sort_order" value="{{ $brand->sort_order }}">
                                                <input type="hidden" name="is_active" value="{{ $brand->is_active ? '0' : '1' }}">
                                                <button type="submit" class="btn btn-outline btn-sm">
                                                    {{ $brand->is_active ? 'Disable' : 'Enable' }}
                                                </button>
                                            </form>
                                            <form method="POST" action="{{ route('admin.brands.destroy', $brand) }}" onsubmit="return confirm('Delete this brand?');">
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
                <div>{{ $brands->links() }}</div>
            @endif
        </div>

        <div class="card stack-md" style="align-self: start;">
            <h2 class="h2">Add New Brand</h2>
            <form method="POST" action="{{ route('admin.brands.store') }}" enctype="multipart/form-data" class="stack-md">
                @csrf

                <div class="field">
                    <label class="label" for="brand-name">Brand Name *</label>
                    <input id="brand-name" name="name" type="text" class="input" required value="{{ old('name') }}" placeholder="e.g. Samsung, Apple, Google">
                </div>

                <div class="field">
                    <label class="label" for="brand-order">Sort Order</label>
                    <input id="brand-order" name="sort_order" type="number" min="0" max="999" class="input" value="{{ old('sort_order', 0) }}">
                </div>

                <div class="field">
                    <label class="label" for="brand-logo">Logo (Optional, max 2MB)</label>
                    <input id="brand-logo" name="logo" type="file" class="input" accept="image/jpeg,image/png,image/webp">
                </div>

                <label class="row" style="gap: 8px; cursor: pointer;">
                    <input type="checkbox" name="is_active" value="1" checked>
                    <span class="label">Active in App Drawer &amp; Filters</span>
                </label>

                <button type="submit" class="btn btn-primary">Create Brand</button>
            </form>
        </div>
    </div>
@endsection
