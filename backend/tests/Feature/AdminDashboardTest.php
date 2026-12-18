<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Enums\UserRole;
use App\Models\Phone;
use App\Models\Shop;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_user_cannot_view_any_protected_page_without_login(): void
    {
        $this->get('/')->assertRedirect(route('admin.login'));
        $this->get('/phones')->assertRedirect(route('admin.login'));
        $this->get('/admin')->assertRedirect(route('admin.login'));
        $this->get('/admin/phones')->assertRedirect(route('admin.login'));
        $this->get('/admin/shops')->assertRedirect(route('admin.login'));
        $this->get('/admin/analytics')->assertRedirect(route('admin.login'));
        $this->get('/admin/security')->assertRedirect(route('admin.login'));
    }

    public function test_admin_can_sign_in_and_access_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@phoneprice.test',
            'password' => Hash::make('Secret@123'),
        ]);

        $response = $this->post('/admin/login', [
            'email' => 'admin@phoneprice.test',
            'password' => 'Secret@123',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);

        $dashboard = $this->actingAs($admin)->get('/admin');
        $dashboard->assertOk()->assertSee('Dashboard Overview');
    }

    public function test_login_is_rate_limited_after_repeated_failures(): void
    {
        User::factory()->admin()->create([
            'email' => 'rate@phoneprice.test',
            'password' => Hash::make('Correct@123'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->post('/admin/login', [
                'email' => 'rate@phoneprice.test',
                'password' => 'WrongPassword',
            ])->assertSessionHasErrors('email');
        }

        $this->post('/admin/login', [
            'email' => 'rate@phoneprice.test',
            'password' => 'Correct@123',
        ])->assertStatus(429);

        $this->assertGuest();
    }

    public function test_uploading_phone_requires_at_least_two_images_and_one_shop_reference(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['role' => UserRole::Admin]);
        $shop = Shop::query()->create([
            'name' => 'Pickaboo',
            'slug' => 'pickaboo',
            'is_active' => true,
            'is_verified' => true,
        ]);

        $response = $this->actingAs($admin)->post('/admin/phones', [
            'name' => 'Pixel 10 Pro',
            'brand' => 'Google',
            'price' => '110000',
            'currency' => 'BDT',
            'stock_quantity' => 5,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'short_specification' => '6.7 OLED, Tensor G5, 12GB/256GB',
            'detailed_specification' => 'Complete specification text for Google Pixel 10 Pro.',
            'images' => [
                UploadedFile::fake()->image('front.jpg'),
            ],
            'shop_references' => [],
        ]);

        $response->assertSessionHasErrors(['images', 'shop_references']);
    }

    public function test_admin_can_upload_phone_with_multiple_images_and_multiple_shops_and_track_most_visited(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $shopOne = Shop::query()->create([
            'name' => 'Pickaboo',
            'slug' => 'pickaboo',
            'is_active' => true,
            'is_verified' => true,
        ]);
        $shopTwo = Shop::query()->create([
            'name' => 'Star Tech',
            'slug' => 'star-tech',
            'is_active' => true,
            'is_verified' => true,
        ]);

        $response = $this->actingAs($admin)->post('/admin/phones', [
            'name' => 'Galaxy S25 Ultra',
            'brand' => 'Samsung',
            'sku' => 'SAM-S25U-256',
            'price' => '145000.00',
            'discount_price' => '139000.00',
            'currency' => 'BDT',
            'stock_quantity' => 12,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'is_featured' => '1',
            'short_specification' => '6.8 AMOLED 120Hz · Snapdragon 8 Elite · 12GB/256GB',
            'ram' => '12 GB',
            'storage' => '256 GB',
            'display' => '6.8 AMOLED',
            'processor' => 'Snapdragon 8 Elite',
            'camera' => '200MP Quad',
            'battery' => '5000mAh',
            'detailed_specification' => 'Full Samsung Galaxy S25 Ultra specification with titanium frame and S-Pen.',
            'images' => [
                UploadedFile::fake()->image('front.jpg'),
                UploadedFile::fake()->image('back.png'),
                UploadedFile::fake()->image('side.webp'),
            ],
            'primary_new_image_index' => 0,
            'shop_references' => [
                [
                    'shop_id' => $shopOne->id,
                    'shop_price' => '139000.00',
                    'product_url' => 'https://www.pickaboo.com/s25-ultra',
                    'in_stock' => '1',
                    'notes' => 'Official Warranty',
                ],
                [
                    'shop_id' => $shopTwo->id,
                    'shop_price' => '141500.00',
                    'product_url' => 'https://www.startech.com.bd/s25-ultra',
                    'in_stock' => '1',
                    'notes' => 'Same-day delivery',
                ],
            ],
        ]);

        /** @var Phone $phone */
        $phone = Phone::query()->with(['images', 'shops'])->firstOrFail();

        $response->assertRedirect(route('admin.phones.show', $phone));
        $this->assertCount(3, $phone->images);
        $this->assertCount(2, $phone->shops);

        foreach ($phone->images as $image) {
            Storage::disk('public')->assertExists($image->path);
        }

        // Visit the phone twice via authenticated storefront preview and once via API to record 3 views
        $this->actingAs($admin)->get(route('storefront.phones.show', $phone->slug))->assertOk();
        $this->actingAs($admin)->get(route('storefront.phones.show', $phone->slug))->assertOk();
        $this->getJson("/api/v1/phones/{$phone->slug}")
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(3, 'data.images')
            ->assertJsonCount(2, 'data.shops');

        $phone->refresh();
        $this->assertSame(3, $phone->views_count);

        // Verify dashboard & analytics reflect visitor count and most-visited product
        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Galaxy S25 Ultra');

        $this->actingAs($admin)
            ->get('/admin/analytics')
            ->assertOk()
            ->assertSee('Galaxy S25 Ultra');
    }

    public function test_update_cannot_drop_images_below_two(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $shop = Shop::query()->create([
            'name' => 'Apple Gadgets BD',
            'slug' => 'apple-gadgets-bd',
            'is_active' => true,
            'is_verified' => true,
        ]);

        $this->actingAs($admin)->post('/admin/phones', [
            'name' => 'iPhone 17 Pro',
            'brand' => 'Apple',
            'price' => '165000',
            'currency' => 'BDT',
            'stock_quantity' => 8,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'short_specification' => 'A19 Pro, 6.3 OLED, 256GB',
            'detailed_specification' => 'Full Apple iPhone 17 Pro detailed specification.',
            'images' => [
                UploadedFile::fake()->image('one.jpg'),
                UploadedFile::fake()->image('two.jpg'),
            ],
            'shop_references' => [
                ['shop_id' => $shop->id, 'in_stock' => '1'],
            ],
        ]);

        /** @var Phone $phone */
        $phone = Phone::query()->with('images')->firstOrFail();
        $firstImageId = $phone->images->firstOrFail()->id;

        $updateResponse = $this->actingAs($admin)->put("/admin/phones/{$phone->id}", [
            'name' => 'iPhone 17 Pro',
            'brand' => 'Apple',
            'price' => '165000',
            'currency' => 'BDT',
            'stock_quantity' => 8,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'short_specification' => 'A19 Pro, 6.3 OLED, 256GB',
            'detailed_specification' => 'Full Apple iPhone 17 Pro detailed specification.',
            'remove_image_ids' => [$firstImageId],
            'shop_references' => [
                ['shop_id' => $shop->id, 'in_stock' => '1'],
            ],
        ]);

        $updateResponse->assertSessionHasErrors('images');
    }

    public function test_admin_can_create_shop_and_delete_phone(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();

        $shopResponse = $this->actingAs($admin)->post('/admin/shops', [
            'name' => 'Gadget & Gear',
            'website_url' => 'https://gadgetandgear.com',
            'location' => 'Dhaka',
            'is_verified' => '1',
            'is_active' => '1',
        ]);

        $shopResponse->assertRedirect(route('admin.shops.index'));
        $shop = Shop::query()->where('name', 'Gadget & Gear')->firstOrFail();

        $this->actingAs($admin)->post('/admin/phones', [
            'name' => 'OnePlus 13',
            'brand' => 'OnePlus',
            'price' => '85000',
            'currency' => 'BDT',
            'stock_quantity' => 5,
            'status' => PhoneStatus::Published->value,
            'condition' => PhoneCondition::BrandNew->value,
            'short_specification' => 'Snapdragon 8 Elite, 12GB/256GB',
            'detailed_specification' => 'Full specification for OnePlus 13.',
            'images' => [
                UploadedFile::fake()->image('one.jpg'),
                UploadedFile::fake()->image('two.jpg'),
            ],
            'shop_references' => [
                ['shop_id' => $shop->id, 'in_stock' => '1'],
            ],
        ]);

        $phone = Phone::query()->firstOrFail();
        $this->actingAs($admin)
            ->delete("/admin/phones/{$phone->id}")
            ->assertRedirect(route('admin.phones.index'));

        $this->assertDatabaseMissing('phones', ['id' => $phone->id]);
    }

    public function test_database_cache_driver_does_not_trigger_incomplete_class_errors(): void
    {
        config(['cache.default' => 'database']);

        $admin = User::factory()->admin()->create();
        Shop::query()->create([
            'name' => 'Cache Shop',
            'slug' => 'cache-shop',
            'is_active' => true,
            'is_verified' => true,
        ]);

        // First call populates database cache; second call reads from database cache
        $this->actingAs($admin)->get('/phones')->assertOk();
        $this->actingAs($admin)->get('/phones')->assertOk();

        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->actingAs($admin)->get('/admin')->assertOk();

        $this->actingAs($admin)->get('/admin/phones/create')->assertOk();
        $this->actingAs($admin)->get('/admin/phones/create')->assertOk();
    }
}
