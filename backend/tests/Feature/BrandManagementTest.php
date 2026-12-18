<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Models\Brand;
use App\Models\Phone;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BrandManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_brand_upload_phone_under_brand_and_fetch_from_api(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $shop = Shop::query()->create([
            'name' => 'Pickaboo',
            'slug' => 'pickaboo',
            'is_active' => true,
            'is_verified' => true,
        ]);

        $this->actingAs($admin)->post('/admin/brands', [
            'name' => 'Samsung',
            'sort_order' => 1,
            'is_active' => '1',
        ])->assertRedirect(route('admin.brands.index'));

        /** @var Brand $brand */
        $brand = Brand::query()->where('name', 'Samsung')->firstOrFail();

        $this->actingAs($admin)->post('/admin/phones', [
            'name' => 'Galaxy Z Fold 7',
            'brand_id' => $brand->id,
            'price' => '189000',
            'currency' => 'BDT',
            'stock_quantity' => 5,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'short_specification' => '7.6 Foldable AMOLED, Snapdragon 8 Elite',
            'detailed_specification' => 'Full specification for Galaxy Z Fold 7.',
            'images' => [
                UploadedFile::fake()->image('fold-1.jpg'),
                UploadedFile::fake()->image('fold-2.jpg'),
            ],
            'shop_references' => [
                ['shop_id' => $shop->id, 'in_stock' => '1'],
            ],
        ])->assertRedirect();

        /** @var Phone $phone */
        $phone = Phone::query()->firstOrFail();
        $this->assertSame($brand->id, $phone->brand_id);
        $this->assertSame('Samsung', $phone->brand);

        $this->getJson('/api/v1/brands')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.name', 'Samsung')
            ->assertJsonPath('data.0.phonesCount', 1);
    }
}
