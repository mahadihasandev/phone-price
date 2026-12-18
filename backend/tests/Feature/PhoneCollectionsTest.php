<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Models\Phone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhoneCollectionsTest extends TestCase
{
    use RefreshDatabase;

    private function seedPhone(
        string $name,
        string $brand,
        string $slug,
        string $price,
        ?string $discountPrice,
        string $ram,
        string $storage,
        bool $featured = false,
    ): Phone {
        return Phone::query()->create([
            'name' => $name,
            'slug' => $slug,
            'brand' => $brand,
            'sku' => strtoupper(str_replace('-', '', $slug)),
            'price' => $price,
            'discount_price' => $discountPrice,
            'currency' => 'BDT',
            'stock_quantity' => 10,
            'status' => PhoneStatus::Published,
            'condition' => PhoneCondition::BrandNew,
            'is_featured' => $featured,
            'ram' => $ram,
            'storage' => $storage,
            'short_specification' => 'AMOLED display & fast charging',
            'detailed_specification' => 'Detailed specifications',
        ]);
    }

    public function test_budget_value_and_reasonable_collections_return_expected_order(): void
    {
        $this->seedPhone('Flagship Ultra', 'BrandA', 'flagship-ultra', '160000.00', null, '12 GB', '256 GB');
        $this->seedPhone('Budget Hero', 'BrandB', 'budget-hero', '32000.00', '29000.00', '8 GB', '128 GB');
        $this->seedPhone('Value Monster', 'BrandC', 'value-monster', '45000.00', '39000.00', '16 GB', '512 GB', true);
        $this->seedPhone('Sweet Midrange', 'BrandD', 'sweet-midrange', '55000.00', '52000.00', '12 GB', '256 GB', true);

        $budget = $this->getJson('/api/v1/phones?collection=budget');
        $budget->assertOk();
        $budgetNames = collect($budget->json('data.items'))->pluck('name')->all();
        $this->assertSame('Budget Hero', $budgetNames[0]);

        $value = $this->getJson('/api/v1/phones?collection=value');
        $value->assertOk();
        $valueNames = collect($value->json('data.items'))->pluck('name')->all();
        $this->assertSame('Value Monster', $valueNames[0]);

        $reasonable = $this->getJson('/api/v1/phones?collection=reasonable');
        $reasonable->assertOk();
        $reasonableNames = collect($reasonable->json('data.items'))->pluck('name')->all();
        $this->assertNotContains('Flagship Ultra', $reasonableNames);
        $this->assertContains('Sweet Midrange', $reasonableNames);
    }
}
