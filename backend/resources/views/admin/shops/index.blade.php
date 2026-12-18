@extends('layouts.admin')

@section('title', 'Shop References')
@section('page-title', 'Shop References')
@section('page-subtitle', 'Manage partner & reference stores linked to phone products')

@section('content')
    <div class="two-col">
        <div class="card stack-md">
            <h2 class="h2">Registered Shops</h2>
            @if ($shops->isEmpty())
                <div class="muted">No shops created yet. Add your first shop on the right.</div>
            @else
                <div class="table-wrap">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Shop</th>
                                <th>Location / Phone</th>
                                <th>Phones</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($shops as $shop)
                                <tr>
                                    <td>
                                        <div style="font-weight: 600;">
                                            {{ $shop->name }}
                                            @if ($shop->is_verified)
                                                <span class="badge badge-blue">Verified</span>
                                            @endif
                                        </div>
                                        @if ($shop->website_url)
                                            <a href="{{ $shop->website_url }}" target="_blank" rel="noopener" class="muted" style="color: var(--primary);">
                                                {{ $shop->website_url }}
                                            </a>
                                        @endif
                                    </td>
                                    <td>
                                        <div>{{ $shop->location ?? '—' }}</div>
                                        <div class="muted">{{ $shop->phone_number ?? '' }}</div>
                                    </td>
                                    <td><span class="badge badge-slate">{{ $shop->phones_count }} phones</span></td>
                                    <td>
                                        <span class="badge {{ $shop->is_active ? 'badge-emerald' : 'badge-rose' }}">
                                            {{ $shop->is_active ? 'Active' : 'Inactive' }}
                                        </span>
                                    </td>
                                    <td>
                                        <div class="row" style="gap: 6px; flex-wrap: nowrap;">
                                            <form method="POST" action="{{ route('admin.shops.update', $shop) }}">
                                                @csrf
                                                @method('PUT')
                                                <input type="hidden" name="name" value="{{ $shop->name }}">
                                                <input type="hidden" name="website_url" value="{{ $shop->website_url }}">
                                                <input type="hidden" name="phone_number" value="{{ $shop->phone_number }}">
                                                <input type="hidden" name="location" value="{{ $shop->location }}">
                                                <input type="hidden" name="is_verified" value="{{ $shop->is_verified ? '1' : '0' }}">
                                                <input type="hidden" name="is_active" value="{{ $shop->is_active ? '0' : '1' }}">
                                                <button type="submit" class="btn btn-outline btn-sm">
                                                    {{ $shop->is_active ? 'Disable' : 'Enable' }}
                                                </button>
                                            </form>
                                            <form method="POST" action="{{ route('admin.shops.destroy', $shop) }}" onsubmit="return confirm('Delete this shop?');">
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
                <div>{{ $shops->links() }}</div>
            @endif
        </div>

        <div class="card stack-md" style="align-self: start;">
            <h2 class="h2">Add New Shop</h2>
            <form method="POST" action="{{ route('admin.shops.store') }}" class="stack-md">
                @csrf
                <div class="field">
                    <label class="label" for="shop-name">Shop Name *</label>
                    <input id="shop-name" name="name" type="text" class="input" required value="{{ old('name') }}" placeholder="e.g. Gadget & Gear">
                </div>

                <div class="field">
                    <label class="label" for="website_url">Website URL</label>
                    <input id="website_url" name="website_url" type="url" class="input" value="{{ old('website_url') }}" placeholder="https://example.com">
                </div>

                <div class="field">
                    <label class="label" for="phone_number">Contact Phone</label>
                    <input id="phone_number" name="phone_number" type="text" class="input" value="{{ old('phone_number') }}" placeholder="+880 1700-000000">
                </div>

                <div class="field">
                    <label class="label" for="location">Location / Branch</label>
                    <input id="location" name="location" type="text" class="input" value="{{ old('location') }}" placeholder="Bashundhara City, Dhaka">
                </div>

                <label class="row" style="gap: 8px; cursor: pointer;">
                    <input type="checkbox" name="is_verified" value="1" checked>
                    <span class="label">Verified Shop</span>
                </label>

                <label class="row" style="gap: 8px; cursor: pointer;">
                    <input type="checkbox" name="is_active" value="1" checked>
                    <span class="label">Active for Selection</span>
                </label>

                <button type="submit" class="btn btn-primary">Create Shop</button>
            </form>
        </div>
    </div>
@endsection
