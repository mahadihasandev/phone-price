<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Shop;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ShopSeeder extends Seeder
{
    public function run(): void
    {
        $shops = [
            [
                'name' => 'Pickaboo',
                'website_url' => 'https://www.pickaboo.com',
                'location' => 'Dhaka, Bangladesh',
                'is_verified' => true,
            ],
            [
                'name' => 'Apple Gadgets BD',
                'website_url' => 'https://www.applegadgetsbd.com',
                'location' => 'Bashundhara City, Dhaka',
                'is_verified' => true,
            ],
            [
                'name' => 'Star Tech',
                'website_url' => 'https://www.startech.com.bd',
                'location' => 'Multiplan Center, Dhaka',
                'is_verified' => true,
            ],
            [
                'name' => 'Kry International',
                'website_url' => 'https://kryinternational.com',
                'location' => 'Jamuna Future Park, Dhaka',
                'is_verified' => true,
            ],
            [
                'name' => 'Daraz Mall Official',
                'website_url' => 'https://www.daraz.com.bd',
                'location' => 'Online Marketplace',
                'is_verified' => true,
            ],
        ];

        foreach ($shops as $shopData) {
            $slug = Str::slug($shopData['name']);
            Shop::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $shopData['name'],
                    'website_url' => $shopData['website_url'],
                    'location' => $shopData['location'],
                    'is_verified' => $shopData['is_verified'],
                    'is_active' => true,
                ],
            );
        }
    }
}
