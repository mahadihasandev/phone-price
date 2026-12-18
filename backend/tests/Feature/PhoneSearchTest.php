<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Models\Phone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhoneSearchTest extends TestCase
{
    use RefreshDatabase;

    private function createPublishedPhone(
        string $name,
        string $brand,
        string $slug,
        string $sku,
        string $price,
        string $shortSpec = 'OLED display with triple camera setup',
    ): Phone {
        return Phone::query()->create([
            'name' => $name,
            'slug' => $slug,
            'brand' => $brand,
            'sku' => $sku,
            'price' => $price,
            'currency' => 'BDT',
            'stock_quantity' => 10,
            'status' => PhoneStatus::Published,
            'condition' => PhoneCondition::BrandNew,
            'short_specification' => $shortSpec,
            'detailed_specification' => 'Detailed spec placeholder',
        ]);
    }

    public function test_single_letter_s_prioritizes_first_word_starts_with_s_and_excludes_spec_only_noise(): void
    {
        $this->createPublishedPhone(
            'Apple iPhone SE',
            'Apple',
            'apple-iphone-se',
            'APL-SE-128',
            '55000.00',
        );
        $this->createPublishedPhone(
            'Samsung Galaxy S25 Ultra',
            'Samsung',
            'samsung-galaxy-s25-ultra',
            'SAM-S25U-256',
            '145000.00',
        );
        $this->createPublishedPhone(
            'Google Pixel 9 Pro XL',
            'Google',
            'google-pixel-9-pro-xl',
            'GOO-P9PXL-256',
            '118000.00',
            'Snapdragon sensors & Super Actua display',
        );

        $response = $this->getJson('/api/v1/phones?search=s&sort=price_asc');
        $response->assertOk();

        /** @var list<string> $names */
        $names = collect($response->json('data.items'))->pluck('name')->all();

        $this->assertSame(['Samsung Galaxy S25 Ultra', 'Apple iPhone SE'], $names);
    }

    public function test_prefix_sa_matches_phones_starting_with_sa_like_samsung(): void
    {
        $this->createPublishedPhone(
            'Samsung Galaxy A56',
            'Samsung',
            'samsung-galaxy-a56',
            'SAM-A56-128',
            '48000.00',
        );
        $this->createPublishedPhone(
            'Apple iPhone SE',
            'Apple',
            'apple-iphone-se',
            'APL-SE-128',
            '55000.00',
            'Satellite SOS and Super Retina display',
        );
        $this->createPublishedPhone(
            'Google Pixel 9',
            'Google',
            'google-pixel-9',
            'GOO-P9-128',
            '82000.00',
        );

        $response = $this->getJson('/api/v1/phones?search=sa&sort=price_asc');
        $response->assertOk();

        /** @var list<string> $names */
        $names = collect($response->json('data.items'))->pluck('name')->all();

        $this->assertSame(['Samsung Galaxy A56'], $names);
    }

    public function test_multi_word_and_spec_search_calculate_accurately_in_backend(): void
    {
        $this->createPublishedPhone(
            'Samsung Galaxy A56',
            'Samsung',
            'samsung-galaxy-a56',
            'SAM-A56-128',
            '48000.00',
            'Super AMOLED 120Hz display',
        );
        $this->createPublishedPhone(
            'Samsung Galaxy S25 Ultra',
            'Samsung',
            'samsung-galaxy-s25-ultra',
            'SAM-S25U-256',
            '145000.00',
            'Dynamic LTPO AMOLED 2X 200MP camera',
        );

        $multiToken = $this->getJson('/api/v1/phones?search=sam%20ultra');
        $multiToken->assertOk();
        $this->assertSame(
            ['Samsung Galaxy S25 Ultra'],
            collect($multiToken->json('data.items'))->pluck('name')->all(),
        );

        $specMatch = $this->getJson('/api/v1/phones?search=200mp');
        $specMatch->assertOk();
        $this->assertSame(
            ['Samsung Galaxy S25 Ultra'],
            collect($specMatch->json('data.items'))->pluck('name')->all(),
        );
    }
}
