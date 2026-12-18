@php
    $isEdit = isset($phone);
    $existingShops = old('shop_references');
    if ($existingShops === null && $isEdit) {
        $existingShops = $phone->shops->map(fn ($shop) => [
            'shop_id' => $shop->id,
            'shop_price' => $shop->pivot->shop_price,
            'product_url' => $shop->pivot->product_url,
            'in_stock' => $shop->pivot->in_stock ? '1' : '0',
            'notes' => $shop->pivot->notes,
        ])->values()->all();
    }
    if (empty($existingShops)) {
        $existingShops = [['shop_id' => '', 'shop_price' => '', 'product_url' => '', 'in_stock' => '1', 'notes' => '']];
    }
@endphp

<div class="stack-lg">
    <div class="card stack-md">
        <h2 class="h2">Basic Information &amp; Pricing</h2>

        <div class="form-grid">
            <div class="field">
                <label class="label" for="name">Phone Name *</label>
                <input id="name" name="name" type="text" class="input" required value="{{ old('name', $phone->name ?? '') }}" placeholder="e.g. Samsung Galaxy S25 Ultra">
            </div>

            <div class="field">
                <div class="row-between">
                    <label class="label" for="brand_id">Brand *</label>
                    <a href="{{ route('admin.brands.index') }}" target="_blank" rel="noopener" style="font-size: 12px; color: var(--primary); font-weight: 600;">
                        Manage Brands ↗
                    </a>
                </div>
                <select id="brand_id" name="brand_id" class="select" required>
                    <option value="">Select a brand...</option>
                    @foreach ($brands as $brandItem)
                        @php
                            $selectedBrandId = old('brand_id', $phone->brand_id ?? '');
                            $matchesLegacyName = $selectedBrandId === '' && isset($phone) && strcasecmp($phone->brand, $brandItem->name) === 0;
                        @endphp
                        <option value="{{ $brandItem->id }}" {{ ((string) $selectedBrandId === (string) $brandItem->id || $matchesLegacyName) ? 'selected' : '' }}>
                            {{ $brandItem->name }}
                        </option>
                    @endforeach
                </select>
            </div>

            <div class="field">
                <label class="label" for="sku">SKU (Optional, Unique)</label>
                <input id="sku" name="sku" type="text" class="input" value="{{ old('sku', $phone->sku ?? '') }}" placeholder="e.g. SAM-S25U-256">
            </div>

            <div class="field">
                <label class="label" for="condition">Condition *</label>
                <select id="condition" name="condition" class="select" required>
                    @foreach ($conditions as $condition)
                        <option value="{{ $condition->value }}" {{ old('condition', $phone->condition->value ?? 'brand_new') === $condition->value ? 'selected' : '' }}>
                            {{ $condition->label() }}
                        </option>
                    @endforeach
                </select>
            </div>
        </div>

        <div class="form-grid-3">
            <div class="field">
                <label class="label" for="currency">Currency *</label>
                <input id="currency" name="currency" type="text" class="input" required value="{{ old('currency', $phone->currency ?? 'BDT') }}" maxlength="10">
            </div>

            <div class="field">
                <label class="label" for="price">Official Price *</label>
                <input id="price" name="price" type="number" step="0.01" min="0.01" class="input" required value="{{ old('price', $phone->price ?? '') }}" placeholder="129999.00">
            </div>

            <div class="field">
                <label class="label" for="discount_price">Unofficial Price (Optional)</label>
                <input id="discount_price" name="discount_price" type="number" step="0.01" min="0.01" class="input" value="{{ old('discount_price', $phone->discount_price ?? '') }}" placeholder="119999.00">
            </div>
        </div>

        <div class="form-grid-3">
            <div class="field">
                <label class="label" for="stock_quantity">Stock Quantity *</label>
                <input id="stock_quantity" name="stock_quantity" type="number" min="0" class="input" required value="{{ old('stock_quantity', $phone->stock_quantity ?? 10) }}">
            </div>

            <div class="field">
                <label class="label" for="status">Publish Status *</label>
                <select id="status" name="status" class="select" required>
                    @foreach ($statuses as $status)
                        <option value="{{ $status->value }}" {{ old('status', $phone->status->value ?? 'published') === $status->value ? 'selected' : '' }}>
                            {{ $status->label() }}
                        </option>
                    @endforeach
                </select>
            </div>

            <div class="field" style="justify-content: flex-end;">
                <label class="row" style="gap: 8px; padding: 10px 0; cursor: pointer;">
                    <input type="checkbox" name="is_featured" value="1" {{ old('is_featured', $phone->is_featured ?? false) ? 'checked' : '' }}>
                    <span class="label">Feature on Storefront</span>
                </label>
            </div>
        </div>
    </div>

    <div class="card stack-md">
        <h2 class="h2">Specifications</h2>

        <div class="field">
            <label class="label" for="short_specification">Small Specification (Quick Highlights Summary) *</label>
            <input
                id="short_specification"
                name="short_specification"
                type="text"
                class="input"
                required
                maxlength="500"
                value="{{ old('short_specification', $phone->short_specification ?? '') }}"
                placeholder="6.8&quot; AMOLED 120Hz · Snapdragon 8 Elite · 12GB/256GB · 200MP · 5000mAh"
            >
        </div>

        <div class="form-grid-3">
            <div class="field">
                <label class="label" for="ram">RAM</label>
                <input id="ram" name="ram" type="text" class="input" value="{{ old('ram', $phone->ram ?? '') }}" placeholder="12 GB">
            </div>
            <div class="field">
                <label class="label" for="storage">Storage</label>
                <input id="storage" name="storage" type="text" class="input" value="{{ old('storage', $phone->storage ?? '') }}" placeholder="256 GB">
            </div>
            <div class="field">
                <label class="label" for="display">Display</label>
                <input id="display" name="display" type="text" class="input" value="{{ old('display', $phone->display ?? '') }}" placeholder="6.8&quot; LTPO AMOLED 120Hz">
            </div>
            <div class="field">
                <label class="label" for="processor">Processor</label>
                <input id="processor" name="processor" type="text" class="input" value="{{ old('processor', $phone->processor ?? '') }}" placeholder="Snapdragon 8 Elite">
            </div>
            <div class="field">
                <label class="label" for="camera">Camera</label>
                <input id="camera" name="camera" type="text" class="input" value="{{ old('camera', $phone->camera ?? '') }}" placeholder="200MP + 50MP + 12MP">
            </div>
            <div class="field">
                <label class="label" for="battery">Battery</label>
                <input id="battery" name="battery" type="text" class="input" value="{{ old('battery', $phone->battery ?? '') }}" placeholder="5000 mAh, 45W Fast Charge">
            </div>
        </div>

        <div class="field">
            <label class="label" for="detailed_specification">Descriptive Specification (Full Details) *</label>
            <textarea
                id="detailed_specification"
                name="detailed_specification"
                class="textarea"
                style="min-height: 170px;"
                required
                placeholder="Use [SECTION] headings (e.g. [DISPLAY], [PLATFORM], [CAMERA], [BATTERY]) with Key: Value lines..."
            >{{ old('detailed_specification', $phone->detailed_specification ?? '') }}</textarea>
        </div>
    </div>

    <div class="card stack-md">
        <div class="row-between">
            <div>
                <h2 class="h2">Phone Gallery Images (Minimum 2 Required) *</h2>
                <div class="muted">Upload at least 2 high-resolution photos (JPG, PNG, WEBP, max 2MB each).</div>
            </div>
        </div>

        @if ($isEdit && $phone->images->isNotEmpty())
            <div class="stack-sm">
                <div class="label">Existing Gallery ({{ $phone->images->count() }} images — at least 2 total must remain)</div>
                <div class="gallery-grid">
                    @foreach ($phone->images as $img)
                        <div class="gallery-item">
                            <img src="{{ $img->url }}" alt="{{ $phone->name }}">
                            <label class="row" style="gap: 6px; font-size: 12px; cursor: pointer;">
                                <input type="radio" name="primary_image_id" value="{{ $img->id }}" {{ $img->is_primary ? 'checked' : '' }}>
                                <span>Primary</span>
                            </label>
                            <label class="row" style="gap: 6px; font-size: 12px; color: var(--danger); cursor: pointer;">
                                <input type="checkbox" name="remove_image_ids[]" value="{{ $img->id }}">
                                <span>Remove</span>
                            </label>
                        </div>
                    @endforeach
                </div>
            </div>
        @endif

        <div class="field">
            <label class="label" for="images">{{ $isEdit ? 'Upload Additional Images' : 'Upload Images (Select 2 or more) *' }}</label>
            <input
                id="images"
                name="images[]"
                type="file"
                class="input"
                accept="image/jpeg,image/png,image/webp"
                multiple
                {{ $isEdit ? '' : 'required' }}
            >
            <div id="new-images-preview" class="gallery-grid" style="margin-top: 8px;"></div>
        </div>
    </div>

    <div class="card stack-md">
        <div class="row-between">
            <div>
                <h2 class="h2">Shop References (1 or Multiple Shops) *</h2>
                <div class="muted">Attach one or multiple verified shops where this phone can be purchased, with per-shop prices and links.</div>
            </div>
            <div class="row">
                <a href="{{ route('admin.shops.index') }}" class="btn btn-outline btn-sm" target="_blank" rel="noopener">Manage Shops</a>
                <button type="button" id="add-shop-btn" class="btn btn-primary btn-sm">+ Add Another Shop</button>
            </div>
        </div>

        @if ($shops->isEmpty())
            <div class="alert alert-error">
                No active shops found. Please <a href="{{ route('admin.shops.index') }}" style="text-decoration: underline;">create at least one shop</a> first.
            </div>
        @endif

        <div id="shop-references-container" class="stack-md">
            @foreach ($existingShops as $idx => $ref)
                <div class="shop-row stack-sm" data-shop-row>
                    <div class="form-grid-3">
                        <div class="field">
                            <label class="label">Shop *</label>
                            <select name="shop_references[{{ $idx }}][shop_id]" class="select" required>
                                <option value="">Select a shop...</option>
                                @foreach ($shops as $shop)
                                    <option value="{{ $shop->id }}" {{ (string) ($ref['shop_id'] ?? '') === (string) $shop->id ? 'selected' : '' }}>
                                        {{ $shop->name }} {{ $shop->location ? "({$shop->location})" : '' }}
                                    </option>
                                @endforeach
                            </select>
                        </div>

                        <div class="field">
                            <label class="label">Shop Price (Optional)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                name="shop_references[{{ $idx }}][shop_price]"
                                class="input"
                                value="{{ $ref['shop_price'] ?? '' }}"
                                placeholder="Leave blank to use base price"
                            >
                        </div>

                        <div class="field">
                            <label class="label">Shop Product URL</label>
                            <input
                                type="url"
                                name="shop_references[{{ $idx }}][product_url]"
                                class="input"
                                value="{{ $ref['product_url'] ?? '' }}"
                                placeholder="https://shop.example.com/phone"
                            >
                        </div>
                    </div>

                    <div class="row-between">
                        <div class="row" style="flex: 1;">
                            <label class="row" style="gap: 6px; font-size: 13px; cursor: pointer;">
                                <input type="hidden" name="shop_references[{{ $idx }}][in_stock]" value="0">
                                <input type="checkbox" name="shop_references[{{ $idx }}][in_stock]" value="1" {{ ($ref['in_stock'] ?? '1') === '1' || $ref['in_stock'] === true ? 'checked' : '' }}>
                                <span>In Stock at This Shop</span>
                            </label>
                            <input
                                type="text"
                                name="shop_references[{{ $idx }}][notes]"
                                class="input"
                                style="max-width: 340px;"
                                value="{{ $ref['notes'] ?? '' }}"
                                placeholder="Optional note (e.g. Official 1-year warranty)"
                            >
                        </div>
                        <button type="button" class="btn btn-danger btn-sm remove-shop-row">Remove</button>
                    </div>
                </div>
            @endforeach
        </div>
    </div>

    <div class="row" style="justify-content: flex-end;">
        <a href="{{ route('admin.phones.index') }}" class="btn btn-outline">Cancel</a>
        <button type="submit" class="btn btn-primary">{{ $submitLabel }}</button>
    </div>
</div>

@push('scripts')
<script>
(function () {
    const fileInput = document.getElementById('images');
    const previewContainer = document.getElementById('new-images-preview');
    const isCreateMode = {{ $isEdit ? 'false' : 'true' }};

    if (fileInput && previewContainer) {
        fileInput.addEventListener('change', function () {
            previewContainer.innerHTML = '';
            const files = Array.from(fileInput.files || []);
            files.forEach(function (file, index) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    const card = document.createElement('div');
                    card.className = 'gallery-item';

                    const img = document.createElement('img');
                    img.src = String(event.target.result || '');
                    img.alt = file.name;
                    card.appendChild(img);

                    const caption = document.createElement('div');
                    caption.className = 'muted';
                    caption.style.fontSize = '11px';
                    caption.textContent = file.name;
                    card.appendChild(caption);

                    if (isCreateMode) {
                        const label = document.createElement('label');
                        label.className = 'row';
                        label.style.gap = '6px';
                        label.style.fontSize = '12px';

                        const radio = document.createElement('input');
                        radio.type = 'radio';
                        radio.name = 'primary_new_image_index';
                        radio.value = String(index);
                        if (index === 0) radio.checked = true;

                        const text = document.createElement('span');
                        text.textContent = 'Primary';

                        label.appendChild(radio);
                        label.appendChild(text);
                        card.appendChild(label);
                    }

                    previewContainer.appendChild(card);
                };
                reader.readAsDataURL(file);
            });
        });
    }

    const container = document.getElementById('shop-references-container');
    const addBtn = document.getElementById('add-shop-btn');
    if (!container || !addBtn) return;

    let rowIndex = container.querySelectorAll('[data-shop-row]').length;

    const shopOptionsHtml = `@foreach ($shops as $shop)<option value="{{ $shop->id }}">{{ e($shop->name) }}{{ $shop->location ? ' (' . e($shop->location) . ')' : '' }}</option>@endforeach`;

    function updateRemoveButtons() {
        const rows = container.querySelectorAll('[data-shop-row]');
        rows.forEach(function (row) {
            const removeBtn = row.querySelector('.remove-shop-row');
            if (removeBtn) {
                removeBtn.disabled = rows.length <= 1;
            }
        });
    }

    addBtn.addEventListener('click', function () {
        const idx = rowIndex++;
        const wrapper = document.createElement('div');
        wrapper.className = 'shop-row stack-sm';
        wrapper.setAttribute('data-shop-row', '');
        wrapper.innerHTML = `
            <div class="form-grid-3">
                <div class="field">
                    <label class="label">Shop *</label>
                    <select name="shop_references[${idx}][shop_id]" class="select" required>
                        <option value="">Select a shop...</option>
                        ${shopOptionsHtml}
                    </select>
                </div>
                <div class="field">
                    <label class="label">Shop Price (Optional)</label>
                    <input type="number" step="0.01" min="0.01" name="shop_references[${idx}][shop_price]" class="input" placeholder="Leave blank to use base price">
                </div>
                <div class="field">
                    <label class="label">Shop Product URL</label>
                    <input type="url" name="shop_references[${idx}][product_url]" class="input" placeholder="https://shop.example.com/phone">
                </div>
            </div>
            <div class="row-between">
                <div class="row" style="flex: 1;">
                    <label class="row" style="gap: 6px; font-size: 13px; cursor: pointer;">
                        <input type="hidden" name="shop_references[${idx}][in_stock]" value="0">
                        <input type="checkbox" name="shop_references[${idx}][in_stock]" value="1" checked>
                        <span>In Stock at This Shop</span>
                    </label>
                    <input type="text" name="shop_references[${idx}][notes]" class="input" style="max-width: 340px;" placeholder="Optional note (e.g. Official 1-year warranty)">
                </div>
                <button type="button" class="btn btn-danger btn-sm remove-shop-row">Remove</button>
            </div>
        `;
        container.appendChild(wrapper);
        updateRemoveButtons();
    });

    container.addEventListener('click', function (event) {
        const target = event.target;
        if (target && target.classList.contains('remove-shop-row')) {
            const rows = container.querySelectorAll('[data-shop-row]');
            if (rows.length > 1) {
                target.closest('[data-shop-row]').remove();
                updateRemoveButtons();
            }
        }
    });

    updateRemoveButtons();
})();
</script>
@endpush
