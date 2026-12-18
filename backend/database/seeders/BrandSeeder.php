<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Phone;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        /** @var array<int, array{name: string, code: string, rgb: array{0: int, 1: int, 2: int}}> $brands */
        $brands = [
            ['name' => 'Samsung', 'code' => 'SAM', 'rgb' => [20, 40, 160]],
            ['name' => 'Apple', 'code' => 'APL', 'rgb' => [24, 24, 27]],
            ['name' => 'Google', 'code' => 'PIX', 'rgb' => [26, 115, 232]],
            ['name' => 'Xiaomi', 'code' => 'MI', 'rgb' => [255, 105, 0]],
            ['name' => 'OnePlus', 'code' => '1+', 'rgb' => [235, 0, 40]],
            ['name' => 'Vivo', 'code' => 'VIVO', 'rgb' => [65, 95, 255]],
            ['name' => 'Nothing', 'code' => 'NTH', 'rgb' => [39, 39, 42]],
            ['name' => 'Realme', 'code' => 'RLM', 'rgb' => [234, 179, 8]],
            ['name' => 'Oppo', 'code' => 'OPPO', 'rgb' => [5, 150, 105]],
        ];

        foreach ($brands as $index => $item) {
            $slug = Str::slug($item['name']);
            $logoPath = "brands/seed-{$slug}.png";

            if (! Storage::disk('public')->exists($logoPath)) {
                Storage::disk('public')->put(
                    $logoPath,
                    $this->renderBrandBadgePng($item['code'], $item['rgb']),
                );
            }

            $brand = Brand::query()->updateOrCreate(
                ['name' => $item['name']],
                [
                    'slug' => $slug,
                    'logo_path' => $logoPath,
                    'disk' => 'public',
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );

            Phone::query()
                ->whereNull('brand_id')
                ->where('brand', $item['name'])
                ->update(['brand_id' => $brand->id]);
        }

        Cache::flush();
    }

    /**
     * @param  array{0: int, 1: int, 2: int}  $rgb
     */
    private function renderBrandBadgePng(string $code, array $rgb): string
    {
        $size = 200;
        $img = imagecreatetruecolor($size, $size);

        $bg = imagecolorallocate($img, $rgb[0], $rgb[1], $rgb[2]);
        $ring = imagecolorallocate(
            $img,
            min(255, $rgb[0] + 45),
            min(255, $rgb[1] + 45),
            min(255, $rgb[2] + 45),
        );
        $white = imagecolorallocate($img, 255, 255, 255);

        imagefill($img, 0, 0, $bg);
        imagefilledellipse($img, 100, 100, 168, 168, $ring);
        imagefilledellipse($img, 100, 100, 148, 148, $bg);

        $font = 5;
        $textWidth = imagefontwidth($font) * strlen($code);
        $textHeight = imagefontheight($font);
        $x = (int) (($size - $textWidth) / 2);
        $y = (int) (($size - $textHeight) / 2);

        imagestring($img, $font, $x, $y, $code, $white);

        ob_start();
        imagepng($img);
        $data = (string) ob_get_clean();
        imagedestroy($img);

        return $data;
    }
}
