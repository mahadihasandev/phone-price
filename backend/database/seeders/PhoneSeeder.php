<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use App\Models\Phone;
use App\Models\Shop;
use App\Models\SiteVisit;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PhoneSeeder extends Seeder
{
    /**
     * @var array<string, list<string>>
     */
    private const REAL_PHOTO_URLS = [
        'SAM-S25U-256' => [
            'https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-s25-ultra-sm-s938-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-s25-ultra-sm-s938-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-s25-ultra-sm-s938-3.jpg',
        ],
        'APL-16PM-256' => [
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-max-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-max-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-16-pro-max-3.jpg',
        ],
        'GOO-P9PXL-256' => [
            'https://fdn2.gsmarena.com/vv/pics/google/google-pixel-9-pro-xl-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/google/google-pixel-9-pro-xl-2.jpg',
            'https://fdn2.gsmarena.com/vv/bigpic/google-pixel-9-pro-xl-.jpg',
        ],
        'XIA-15U-512' => [
            'https://fdn2.gsmarena.com/vv/bigpic/xiaomi-15-ultra-.jpg',
            'https://fdn2.gsmarena.com/vv/bigpic/xiaomi-15-ultra-1.jpg',
            'https://commons.wikimedia.org/wiki/Special:FilePath/Xiaomi_15_Ultra.jpg?width=800',
        ],
        'ONP-13-256' => [
            'https://fdn2.gsmarena.com/vv/pics/oneplus/oneplus-13-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/oneplus/oneplus-13-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/oneplus/oneplus-13-3.jpg',
        ],
        'SAM-A56-128' => [
            'https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-a56-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/samsung/samsung-galaxy-a56-2.jpg',
        ],
        'VIV-X200P-512' => [
            'https://fdn2.gsmarena.com/vv/pics/vivo/vivo-x200-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/vivo/vivo-x200-pro-2.jpg',
            'https://fdn2.gsmarena.com/vv/pics/vivo/vivo-x200-pro-3.jpg',
        ],
        'NTH-3AP-256' => [
            'https://fdn2.gsmarena.com/vv/pics/nothing/nothing-phone-3a-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/nothing/nothing-phone-3a-pro-2.jpg',
        ],
        'XIA-RN14PP-256' => [
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-redmi-note-14-pro-plus-5g-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/xiaomi/xiaomi-redmi-note-14-pro-plus-5g-2.jpg',
        ],
        'APL-15REF-128' => [
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/apple/apple-iphone-15-2.jpg',
        ],
        'RLM-GT7P-256' => [
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt7-pro-1.jpg',
            'https://fdn2.gsmarena.com/vv/pics/realme/realme-gt7-pro-2.jpg',
        ],
        'OPP-FX8P-512' => [
            'https://fdn2.gsmarena.com/vv/pics/oppo/oppo-find-x8-pro-3.jpg',
            'https://fdn2.gsmarena.com/vv/pics/oppo/oppo-find-x8-pro-4.jpg',
        ],
    ];

    /**
     * @var array<string, array<string, string>>
     */
    private const CAMERA_SENSORS_BY_SKU = [
        'SAM-S25U-256' => [
            'Main Sensor' => 'Samsung ISOCELL HP2 (200 MP, 1/1.3", 0.6µm, multi-directional PDAF, OIS)',
            'Periscope (5x)' => 'Sony IMX854 (50 MP, 1/2.52", 0.7µm, 5x optical zoom, OIS)',
            'Telephoto (3x)' => 'Sony IMX754 (10 MP, 1/3.52", 1.12µm, 3x optical zoom, OIS)',
            'Ultra-Wide' => 'Samsung ISOCELL JN3 (50 MP, 1/2.5", 120° FOV, Super Steady)',
            'Selfie Sensor' => 'Samsung ISOCELL S5K3LU (12 MP, 1/3.2", 1.12µm, Dual Pixel PDAF)',
        ],
        'APL-16PM-256' => [
            'Main Sensor' => 'Sony IMX903 Custom Stacked CMOS (48 MP, 1/1.14", 1.22µm, 2nd-gen sensor-shift OIS)',
            'Telephoto (5x)' => 'Sony IMX913 Tetraprism (12 MP, 1/3.06", 1.0µm, 3D sensor-shift OIS)',
            'Ultra-Wide' => 'Sony IMX972 (48 MP, 1/2.6", 0.7µm, Hybrid Focus Pixels)',
            'Depth / LiDAR' => 'Time-of-Flight 3D LiDAR Scanner',
            'Selfie Sensor' => 'Sony IMX714 (12 MP, 1/3.6", PDAF, OIS) + SL 3D Face ID',
        ],
        'GOO-P9PXL-256' => [
            'Main Sensor' => 'Samsung ISOCELL GNK (50 MP, 1/1.31", 1.2µm, Octa PD AF, OIS)',
            'Periscope (5x)' => 'Sony IMX858 (48 MP, 1/2.55", 0.7µm, Multi-zone Laser AF, OIS)',
            'Ultra-Wide' => 'Sony IMX858 (48 MP, 1/2.55", 123° FOV, Macro Focus)',
            'Selfie Sensor' => 'Sony IMX858 (42 MP, 1/2.55", PDAF, 103° ultrawide)',
        ],
        'XIA-15U-512' => [
            'Main Sensor' => 'Sony LYT-900 (50 MP, 1-inch type, 1.6µm, Leica Summilux f/1.63, OIS)',
            'Periscope (4.3x)' => 'Samsung ISOCELL HP9 (200 MP, 1/1.4", 0.56µm, f/2.6, OIS)',
            'Telephoto (3x)' => 'Sony IMX858 (50 MP, 1/2.51", floating macro, OIS)',
            'Ultra-Wide' => 'Samsung ISOCELL JN5 (50 MP, 1/2.76", 115° FOV)',
            'Selfie Sensor' => 'OmniVision OV32B40 (32 MP, 1/3.14", 0.7µm)',
        ],
        'ONP-13-256' => [
            'Main Sensor' => 'Sony LYT-808 (50 MP, 1/1.4", 1.12µm, dual-layer stacked, OIS)',
            'Periscope (3x)' => 'Sony LYT-600 / IMX882 (50 MP, 1/1.95", tri-prism, OIS)',
            'Ultra-Wide' => 'Samsung ISOCELL JN5 (50 MP, 1/2.75", 120° FOV, AF)',
            'Selfie Sensor' => 'Sony IMX615 (32 MP, 1/2.74", 0.8µm)',
        ],
        'SAM-A56-128' => [
            'Main Sensor' => 'Sony IMX906 (50 MP, 1/1.56", 1.0µm, PDAF, OIS)',
            'Ultra-Wide' => 'Sony IMX258 (12 MP, 1/3.06", 1.12µm, 123° FOV)',
            'Macro Lens' => 'GalaxyCore GC5035 (5 MP, f/2.4)',
            'Selfie Sensor' => 'Samsung ISOCELL S5K3LC (12 MP, 1/3.2", 10-bit HDR)',
        ],
        'VIV-X200P-512' => [
            'Main Sensor' => 'Sony LYT-818 (50 MP, 1/1.28", ZEISS T* coating, VCS True Color, OIS)',
            'Periscope (3.7x)' => 'Samsung ISOCELL HP9 (200 MP, 1/1.4", ZEISS APO, Tele-Macro, OIS)',
            'Ultra-Wide' => 'Samsung ISOCELL JN1 (50 MP, 1/2.76", 119° FOV, AF)',
            'Selfie Sensor' => 'Samsung ISOCELL KD1 (32 MP, 1/3.44")',
        ],
        'NTH-3AP-256' => [
            'Main Sensor' => 'Samsung ISOCELL GNJ (50 MP, 1/1.56", 1.0µm, Dual Pixel PDAF, OIS)',
            'Periscope (3x)' => 'Sony LYT-600 (50 MP, 1/1.95", 0.8µm, OIS, 60x ultra zoom)',
            'Ultra-Wide' => 'Sony IMX355 (8 MP, 1/4.0", 120° FOV)',
            'Selfie Sensor' => 'Samsung ISOCELL JN1 (50 MP, 1/2.76")',
        ],
        'XIA-RN14PP-256' => [
            'Main Sensor' => 'Samsung ISOCELL HP3 (200 MP, 1/1.4", 0.56µm, 16-in-1 binning, OIS)',
            'Ultra-Wide' => 'Sony IMX355 (8 MP, 1/4.0", 119° FOV)',
            'Macro Lens' => 'OmniVision OV02B10 (2 MP, f/2.4)',
            'Selfie Sensor' => 'OmniVision OV20B (20 MP, 1/4.0")',
        ],
        'APL-15REF-128' => [
            'Main Sensor' => 'Sony Stacked Exmor CMOS (48 MP, 1/1.56", 1.0µm, sensor-shift OIS, 2x crop)',
            'Ultra-Wide' => 'Sony IMX633 (12 MP, 1/2.55", 120° FOV)',
            'Selfie Sensor' => 'Sony IMX714 (12 MP, 1/3.6", PDAF) + SL 3D Face ID',
        ],
        'RLM-GT7P-256' => [
            'Main Sensor' => 'Sony IMX906 (50 MP, 1/1.56", 1.0µm, OIS)',
            'Periscope (3x)' => 'Sony IMX882 / LYT-600 (50 MP, 1/1.95", OIS)',
            'Ultra-Wide' => 'Sony IMX355 (8 MP, 1/4.0", 112° FOV)',
            'Selfie Sensor' => 'Sony IMX480 (16 MP, 1/3.0", 1.0µm)',
        ],
        'OPP-FX8P-512' => [
            'Main Sensor' => 'Sony LYT-808 (50 MP, 1/1.4", 1.12µm, OIS)',
            'Periscope (3x)' => 'Sony LYT-600 (50 MP, 1/1.95", tri-prism, OIS)',
            'Periscope (6x)' => 'Sony IMX858 (50 MP, 1/2.51", OIS)',
            'Ultra-Wide' => 'Samsung ISOCELL JN5 (50 MP, 1/2.76", 120° FOV)',
            'Selfie Sensor' => 'Sony IMX615 (32 MP, 1/2.74")',
        ],
    ];

    public function run(): void
    {
        $admin = User::query()->where('email', 'admin@phoneprice.test')->first();
        $shops = Shop::query()->orderBy('id')->get();

        if ($shops->isEmpty()) {
            return;
        }

        $catalog = [
            [
                'name' => 'Galaxy S25 Ultra',
                'brand' => 'Samsung',
                'sku' => 'SAM-S25U-256',
                'price' => '154999.00',
                'discount_price' => '146999.00',
                'stock_quantity' => 18,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => true,
                'short_specification' => '6.9" Dynamic AMOLED 2X 120Hz · Snapdragon 8 Elite · 12GB/256GB · 200MP · 5000mAh',
                'ram' => '12 GB',
                'storage' => '256 GB',
                'display' => '6.9" LTPO AMOLED 120Hz',
                'processor' => 'Snapdragon 8 Elite',
                'camera' => '200MP + 50MP + 10MP + 50MP',
                'battery' => '5000 mAh, 45W Wired',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
                        '2G / 3G / 4G' => 'Full Global Bands (SA/NSA/Sub6)',
                        'Speed' => 'HSPA, LTE (up to 7CA), 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2025, January 22',
                        'Status' => 'Available · Unofficial Int. Variant in stock',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.8 x 77.6 x 8.2 mm',
                        'Weight' => '218 g',
                        'Build' => 'Glass front (Gorilla Armor 2), glass back, Titanium Grade 5 frame',
                        'SIM' => 'Nano-SIM + eSIM / Dual Nano-SIM',
                        'Protection' => 'IP68 dust/water resistant (up to 1.5m for 30 min) · Built-in S Pen',
                    ],
                    'DISPLAY' => [
                        'Type' => 'Dynamic LTPO AMOLED 2X, 120Hz, HDR10+, 2600 nits (peak)',
                        'Size' => '6.9 inches (~92.5% screen-to-body ratio)',
                        'Resolution' => '1440 x 3120 pixels, 19.5:9 ratio (~498 ppi)',
                        'Protection' => 'Corning Gorilla Armor 2, anti-reflective DX coating',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, up to 7 major Android upgrades, One UI 7',
                        'Chipset' => 'Qualcomm SM8750-AB Snapdragon 8 Elite (3 nm)',
                        'CPU' => 'Octa-core (2x4.47 GHz Oryon V2 Phoenix L + 6x3.53 GHz Phoenix M)',
                        'GPU' => 'Adreno 830',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 12GB RAM · UFS 4.0',
                    ],
                    'MAIN CAMERA' => [
                        'Quad' => '200 MP f/1.7 (wide, OIS) + 10 MP f/2.4 (3x tele, OIS) + 50 MP f/3.4 (5x periscope, OIS) + 50 MP f/1.9 (ultrawide)',
                        'Features' => 'Laser AF, LED flash, auto-HDR, Best Face, Log video',
                        'Video' => '8K@24/30fps, 4K@30/60/120fps, 1080p@240fps, 10-bit HDR',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '12 MP, f/2.2, 26mm (wide), dual pixel PDAF',
                        'Video' => '4K@30/60fps, 1080p@30fps',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with AKG-tuned stereo speakers',
                        '3.5mm jack' => 'No · 32-bit/384kHz audio',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 802.11 a/b/g/n/ac/6e/7, tri-band',
                        'Bluetooth' => '5.4, A2DP, LE',
                        'Positioning' => 'GPS, GLONASS, BDS, GALILEO, QZSS',
                        'NFC / USB' => 'Yes · USB Type-C 3.2, DisplayPort 1.2, OTG',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Ultrasonic under-display fingerprint, accelerometer, gyro, compass, barometer, UWB, Samsung DeX',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 5000 mAh (non-removable)',
                        'Charging' => '45W wired (PD3.0, 65% in 30 min), 15W wireless (Qi2 Ready), 4.5W reverse wireless',
                    ],
                    'MISC' => [
                        'Colors' => 'Titanium Black, Titanium Gray, Titanium Silverblue',
                        'Package' => 'Factory Sealed Box (Unofficial Int. Global · 7 Days Replacement)',
                    ],
                ]),
                'target_views' => 42,
                'palette' => [30, 58, 138],
                'images_count' => 3,
            ],
            [
                'name' => 'iPhone 16 Pro Max',
                'brand' => 'Apple',
                'sku' => 'APL-16PM-256',
                'price' => '174999.00',
                'discount_price' => '168500.00',
                'stock_quantity' => 14,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => true,
                'short_specification' => '6.9" Super Retina XDR 120Hz · A18 Pro · 8GB/256GB · 48MP ProRAW · 4685mAh',
                'ram' => '8 GB',
                'storage' => '256 GB',
                'display' => '6.9" Super Retina XDR ProMotion',
                'processor' => 'Apple A18 Pro (3nm)',
                'camera' => '48MP Fusion + 48MP Ultra Wide + 12MP 5x',
                'battery' => '4685 mAh, MagSafe 25W',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G (SA/NSA/mmWave/Sub6)',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2024, September 09',
                        'Status' => 'Available · Unofficial Global Active/Non-Active',
                    ],
                    'BODY' => [
                        'Dimensions' => '163 x 77.6 x 8.3 mm',
                        'Weight' => '227 g',
                        'Build' => 'Glass front (Ceramic Shield 2024), glass back, Grade 5 Titanium frame',
                        'SIM' => 'Nano-SIM + eSIM (International Dual SIM Physical/eSIM options)',
                        'Protection' => 'IP68 dust/water resistant (up to 6m for 30 min) · Camera Control',
                    ],
                    'DISPLAY' => [
                        'Type' => 'LTPO Super Retina XDR OLED, 120Hz ProMotion, HDR10, Dolby Vision, 2000 nits',
                        'Size' => '6.9 inches (~91.4% screen-to-body ratio)',
                        'Resolution' => '1320 x 2868 pixels, 19.5:9 ratio (~460 ppi)',
                        'Protection' => 'Ceramic Shield glass (2024 gen)',
                    ],
                    'PLATFORM' => [
                        'OS' => 'iOS 18, upgradable to iOS 18.4+, Apple Intelligence',
                        'Chipset' => 'Apple A18 Pro (3 nm)',
                        'CPU' => 'Hexa-core (2x4.05 GHz + 4x2.42 GHz)',
                        'GPU' => 'Apple GPU (6-core graphics)',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 8GB RAM · NVMe',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '48 MP f/1.8 (wide, sensor-shift OIS) + 12 MP f/2.8 (5x tetraprism periscope, 3D OIS) + 48 MP f/2.2 (ultrawide) + TOF 3D LiDAR',
                        'Features' => 'Dual-LED dual-tone flash, Photographic Styles, ProRAW',
                        'Video' => '4K@24/30/60/100/120fps, 1080p@240fps, 10-bit HDR, Dolby Vision, ProRes, Spatial Video',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '12 MP, f/1.9, 23mm (wide), PDAF, OIS + SL 3D depth/Face ID',
                        'Video' => '4K@24/25/30/60fps, gyro-EIS',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers · Spatial Audio capture (4 studio mics)',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 802.11 a/b/g/n/ac/6e/7, tri-band',
                        'Bluetooth' => '5.3, A2DP, LE',
                        'Positioning' => 'Dual-frequency GPS, GLONASS, GALILEO, BDS, QZSS, NavIC',
                        'NFC / USB' => 'Yes (Apple Pay) · USB Type-C 3.2 Gen 2, DisplayPort',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Face ID, accelerometer, gyro, proximity, compass, barometer, UWB gen 2, Emergency SOS via satellite',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 4685 mAh',
                        'Charging' => 'Wired PD2.0 (50% in 30 min), 25W MagSafe wireless, 15W Qi2, 4.5W reverse wired',
                    ],
                    'MISC' => [
                        'Colors' => 'Desert Titanium, Natural Titanium, Black Titanium, White Titanium',
                        'Models' => 'A3296 (Global Physical SIM + eSIM), A3297 (HK/CN Dual Physical)',
                    ],
                ]),
                'target_views' => 36,
                'palette' => [51, 65, 85],
                'images_count' => 3,
            ],
            [
                'name' => 'Pixel 9 Pro XL',
                'brand' => 'Google',
                'sku' => 'GOO-P9PXL-256',
                'price' => '124999.00',
                'discount_price' => '118999.00',
                'stock_quantity' => 11,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => true,
                'short_specification' => '6.8" Super Actua OLED 120Hz · Tensor G4 · 16GB/256GB · 50MP Triple · 5060mAh',
                'ram' => '16 GB',
                'storage' => '256 GB',
                'display' => '6.8" Super Actua LTPO OLED',
                'processor' => 'Google Tensor G4',
                'camera' => '50MP + 48MP 5x + 48MP UW',
                'battery' => '5060 mAh, 37W Fast Charge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G (SA/NSA/Sub6)',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2024, August 13',
                        'Status' => 'Available · Unofficial US/JP/Global Sealed',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.8 x 76.6 x 8.5 mm',
                        'Weight' => '221 g',
                        'Build' => 'Gorilla Glass Victus 2 front/back, polished aluminum frame',
                        'SIM' => 'Nano-SIM + eSIM',
                        'Protection' => 'IP68 dust/water resistant (up to 1.5m for 30 min)',
                    ],
                    'DISPLAY' => [
                        'Type' => 'LTPO OLED, 120Hz, HDR10+, 2000 nits (HBM), 3000 nits (peak)',
                        'Size' => '6.8 inches (~88.0% screen-to-body ratio)',
                        'Resolution' => '1344 x 2992 pixels, 20:9 ratio (~486 ppi)',
                        'Protection' => 'Corning Gorilla Glass Victus 2',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 14/15, up to 7 major Android upgrades + Pixel Drops',
                        'Chipset' => 'Google Tensor G4 (4 nm) + Titan M2 security chip',
                        'CPU' => 'Octa-core (1x3.1 GHz X4 + 3x2.6 GHz A720 + 4x1.92 GHz A520)',
                        'GPU' => 'Mali-G715 MC7',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 16GB RAM · UFS 3.1',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '50 MP f/1.7 (wide, OIS) + 48 MP f/2.8 (5x periscope, OIS) + 48 MP f/1.7 (123° ultrawide)',
                        'Features' => 'Multi-zone Laser AF, Pixel Shift, Ultra-HDR, Best Take, Video Boost',
                        'Video' => '8K@30fps (via Video Boost), 4K@24/30/60fps, 10-bit HDR',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '42 MP, f/2.2, 17mm (ultrawide), PDAF',
                        'Video' => '4K@30/60fps, Auto-HDR',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 802.11 a/b/g/n/ac/6e/7, tri-band',
                        'Bluetooth' => '5.3, A2DP, LE, aptX HD',
                        'Positioning' => 'Dual-band GPS, GLONASS, GALILEO, BDS, QZSS, NavIC',
                        'NFC / USB' => 'Yes · USB Type-C 3.2',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Ultrasonic under-display fingerprint, thermometer (skin temp), UWB, satellite SOS',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 5060 mAh',
                        'Charging' => '37W wired (PD3.0, 70% in 30 min), 23W wireless (Pixel Stand), 12W Qi, reverse wireless',
                    ],
                    'MISC' => [
                        'Colors' => 'Obsidian, Porcelain, Hazel, Rose Quartz',
                        'Package' => 'Google Original Box · USB-C Cable (Charger sold separately)',
                    ],
                ]),
                'target_views' => 27,
                'palette' => [15, 118, 110],
                'images_count' => 3,
            ],
            [
                'name' => 'Xiaomi 15 Ultra',
                'brand' => 'Xiaomi',
                'sku' => 'XIA-15U-512',
                'price' => '132000.00',
                'discount_price' => '126500.00',
                'stock_quantity' => 9,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => true,
                'short_specification' => '6.73" 2K AMOLED 120Hz · Snapdragon 8 Elite · 16GB/512GB · Leica 200MP · 5410mAh',
                'ram' => '16 GB',
                'storage' => '512 GB',
                'display' => '6.73" WQHD+ AMOLED 120Hz',
                'processor' => 'Snapdragon 8 Elite',
                'camera' => '50MP 1-inch + 200MP Periscope',
                'battery' => '5410 mAh, 90W HyperCharge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G SA/NSA',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2025, February 27',
                        'Status' => 'Available · Unofficial Global & CN-Global ROM',
                    ],
                    'BODY' => [
                        'Dimensions' => '161.3 x 75.3 x 9.4 mm',
                        'Weight' => '226 g',
                        'Build' => 'Xiaomi Shield Glass 2.0 front, aluminum frame, glass fiber / eco-leather back',
                        'SIM' => 'Nano-SIM + Nano-SIM + eSIM',
                        'Protection' => 'IP68 dust/water resistant (1.5m for 30 min)',
                    ],
                    'DISPLAY' => [
                        'Type' => 'LTPO AMOLED, 68B colors, 120Hz, Dolby Vision, HDR10+, 3200 nits (peak)',
                        'Size' => '6.73 inches (~89.7% screen-to-body ratio)',
                        'Resolution' => '1440 x 3200 pixels, 20:9 ratio (~522 ppi)',
                        'Protection' => 'Xiaomi Shield Glass 2.0, 1920Hz PWM dimming',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, HyperOS 2',
                        'Chipset' => 'Qualcomm SM8750-AB Snapdragon 8 Elite (3 nm)',
                        'CPU' => 'Octa-core (2x4.32 GHz Oryon V2 + 6x3.53 GHz)',
                        'GPU' => 'Adreno 830',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '512GB 16GB RAM · UFS 4.1',
                    ],
                    'MAIN CAMERA' => [
                        'Quad (Leica)' => '50 MP 1-inch LYT-900 (f/1.6, OIS) + 50 MP (3x floating tele, OIS) + 200 MP HP9 (4.3x periscope, OIS) + 50 MP (ultrawide) + TOF 3D',
                        'Features' => 'Leica Summilux lenses, 67mm filter support, Laser AF, color spectrum sensor',
                        'Video' => '8K@30fps, 4K@30/60/120fps, 1080p@1920fps, Dolby Vision HDR, 10-bit Log',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '32 MP, f/2.0, 21mm (wide)',
                        'Video' => '4K@30/60fps, gyro-EIS',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers · 24-bit/192kHz Hi-Res wireless audio',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 7, dual-band/tri-band',
                        'Bluetooth' => '6.0, A2DP, LE, aptX Lossless, LHDC 5',
                        'NFC / IR / USB' => 'Yes · Infrared port · USB Type-C 3.2 Gen 2, DisplayPort',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Ultrasonic under-display fingerprint, accelerometer, gyro, proximity, compass, barometer',
                    ],
                    'BATTERY' => [
                        'Type' => 'Si/C Li-Ion 5410 mAh (Global) / 6000 mAh (CN)',
                        'Charging' => '90W wired HyperCharge, 80W wireless charging, 10W reverse wireless',
                    ],
                    'MISC' => [
                        'Colors' => 'Black, White, Silver Chrome (Two-tone Leica Edition)',
                        'Package' => '90W Charger & Case included in box',
                    ],
                ]),
                'target_views' => 23,
                'palette' => [180, 83, 9],
                'images_count' => 2,
            ],
            [
                'name' => 'OnePlus 13',
                'brand' => 'OnePlus',
                'sku' => 'ONP-13-256',
                'price' => '94999.00',
                'discount_price' => '89999.00',
                'stock_quantity' => 22,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.82" 2K ProXDR 120Hz · Snapdragon 8 Elite · 12GB/256GB · Hasselblad 50MP · 6000mAh',
                'ram' => '12 GB',
                'storage' => '256 GB',
                'display' => '6.82" 2K LTPO AMOLED',
                'processor' => 'Snapdragon 8 Elite',
                'camera' => '50MP + 50MP 3x + 50MP UW',
                'battery' => '6000 mAh, 100W SuperVOOC',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / CDMA / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G (SA/NSA)',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2024, October 31 (Global Jan 2025)',
                        'Status' => 'Available · Unofficial Indian/Global Sealed',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.9 x 76.5 x 8.5 mm',
                        'Weight' => '210 g',
                        'Build' => 'Ceramic Guard glass front, aluminum frame, glass or microfiber leather back',
                        'SIM' => 'Dual Nano-SIM + eSIM · Alert Slider',
                        'Protection' => 'IP68 & IP69 dust/water/high-pressure hot water jet resistant',
                    ],
                    'DISPLAY' => [
                        'Type' => 'LTPO 4.1 AMOLED, 1B colors, 120Hz, Dolby Vision, HDR10+, 4500 nits (peak)',
                        'Size' => '6.82 inches (~90.7% screen-to-body ratio)',
                        'Resolution' => '1440 x 3168 pixels (~510 ppi) · DisplayMate A++',
                        'Protection' => 'Crystal Shield super-ceramic glass · Aqua Touch 2.0',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, OxygenOS 15 (4 OS upgrades)',
                        'Chipset' => 'Qualcomm SM8750-AB Snapdragon 8 Elite (3 nm)',
                        'CPU' => 'Octa-core (2x4.32 GHz + 6x3.53 GHz)',
                        'GPU' => 'Adreno 830',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 12GB RAM · UFS 4.0',
                    ],
                    'MAIN CAMERA' => [
                        'Triple (Hasselblad)' => '50 MP LYT-808 (wide, OIS) + 50 MP LYT-600 (3x tri-prism periscope, OIS) + 50 MP JN5 (120° ultrawide)',
                        'Features' => 'Hasselblad Color Calibration, Dual-LED flash, HDR',
                        'Video' => '8K@30fps, 4K@30/60fps Dolby Vision, 1080p@240fps',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '32 MP, f/2.4, 21mm (wide)',
                        'Video' => '4K@30/60fps',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers · OReality Audio',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 7, dual-band',
                        'Bluetooth' => '5.4, aptX HD, LHDC 5',
                        'NFC / IR / USB' => 'Yes · Infrared blaster · USB Type-C 3.2 Gen 1',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Ultrasonic under-display fingerprint, BeaconLink walkie-talkie, gyro, compass',
                    ],
                    'BATTERY' => [
                        'Type' => 'Si/C Li-Ion 6000 mAh',
                        'Charging' => '100W wired SuperVOOC (100% in 36 min), 50W magnetic AirVOOC wireless, 10W reverse wireless',
                    ],
                    'MISC' => [
                        'Colors' => 'Black Eclipse, Arctic Dawn, Midnight Ocean',
                        'Package' => '100W SuperVOOC Charger & Protective Case included (IN/CN variants)',
                    ],
                ]),
                'target_views' => 19,
                'palette' => [185, 28, 28],
                'images_count' => 2,
            ],
            [
                'name' => 'Galaxy A56 5G',
                'brand' => 'Samsung',
                'sku' => 'SAM-A56-128',
                'price' => '49999.00',
                'discount_price' => '46999.00',
                'stock_quantity' => 35,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.7" Super AMOLED 120Hz · Exynos 1580 · 8GB/128GB · 50MP OIS · 5000mAh',
                'ram' => '8 GB',
                'storage' => '128 GB',
                'display' => '6.7" FHD+ Super AMOLED 120Hz',
                'processor' => 'Exynos 1580',
                'camera' => '50MP OIS + 12MP + 5MP',
                'battery' => '5000 mAh, 45W Fast Charge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2025, March 02',
                        'Status' => 'Available · Unofficial Global Sealed Box',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.2 x 77.5 x 7.4 mm',
                        'Weight' => '198 g',
                        'Build' => 'Glass front & back (Gorilla Glass Victus+), brushed aluminum frame',
                        'SIM' => 'Dual Nano-SIM + eSIM',
                        'Protection' => 'IP67 dust/water resistant (up to 1m for 30 min)',
                    ],
                    'DISPLAY' => [
                        'Type' => 'Super AMOLED, 120Hz, HDR10+, 1200 nits (HBM), 1900 nits (peak)',
                        'Size' => '6.7 inches (~87.7% screen-to-body ratio)',
                        'Resolution' => '1080 x 2340 pixels, 19.5:9 ratio (~385 ppi)',
                        'Protection' => 'Corning Gorilla Glass Victus+',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, up to 6 major Android upgrades, One UI 7',
                        'Chipset' => 'Exynos 1580 (4 nm)',
                        'CPU' => 'Octa-core (1x2.9 GHz Cortex-A720 + 3x2.6 GHz + 4x1.9 GHz)',
                        'GPU' => 'Xclipse 540 (AMD RDNA architecture)',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '128GB 8GB RAM · UFS 3.1',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '50 MP f/1.8 (wide, OIS) + 12 MP f/2.2 (123° ultrawide) + 5 MP f/2.4 (macro)',
                        'Features' => 'LED flash, panorama, HDR, Awesome Intelligence Eraser',
                        'Video' => '4K@30fps, 1080p@30/60fps, gyro-EIS',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '12 MP, f/2.2 (wide)',
                        'Video' => '4K@30fps, 10-bit HDR video',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN' => 'Wi-Fi 802.11 a/b/g/n/ac/6, dual-band',
                        'Bluetooth' => '5.3, A2DP, LE',
                        'NFC / USB' => 'Yes · USB Type-C 2.0, OTG',
                    ],
                    'FEATURES' => [
                        'Sensors' => 'Optical under-display fingerprint, accelerometer, gyro, compass',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 5000 mAh',
                        'Charging' => '45W wired (65% in 30 min, 100% in 68 min)',
                    ],
                    'MISC' => [
                        'Colors' => 'Awesome Graphite, Awesome Lightgray, Awesome Olive, Awesome Pink',
                        'Package' => 'Phone + USB-C Cable (Unofficial Sealed)',
                    ],
                ]),
                'target_views' => 16,
                'palette' => [37, 99, 235],
                'images_count' => 2,
            ],
            [
                'name' => 'Vivo X200 Pro',
                'brand' => 'Vivo',
                'sku' => 'VIV-X200P-512',
                'price' => '118000.00',
                'discount_price' => null,
                'stock_quantity' => 7,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.78" LTPO AMOLED 120Hz · Dimensity 9400 · 16GB/512GB · Zeiss 200MP APO · 6000mAh',
                'ram' => '16 GB',
                'storage' => '512 GB',
                'display' => '6.78" Equal-Depth Quad Curved',
                'processor' => 'MediaTek Dimensity 9400',
                'camera' => '50MP + 200MP Zeiss APO + 50MP',
                'battery' => '6000 mAh, 90W FlashCharge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G SA/NSA',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2024, October 14',
                        'Status' => 'Available · Global / HK Variant',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.4 x 76 x 8.2 mm',
                        'Weight' => '223 g',
                        'Build' => 'Armor Glass front, glass back, aluminum alloy frame',
                        'Protection' => 'IP68 & IP69 dust/water resistant',
                    ],
                    'DISPLAY' => [
                        'Type' => 'LTPO AMOLED, 1B colors, 120Hz, Dolby Vision, HDR10+, 4500 nits (peak)',
                        'Size' => '6.78 inches (~90.3% screen-to-body ratio)',
                        'Resolution' => '1260 x 2800 pixels (~452 ppi) · 2160Hz PWM dimming',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, Funtouch OS 15 / OriginOS 5 + V3+ Imaging Chip',
                        'Chipset' => 'MediaTek Dimensity 9400 (3 nm)',
                        'CPU' => 'Octa-core (1x3.63 GHz Cortex-X925 + 3x3.3 GHz X4 + 4x2.4 GHz A720)',
                        'GPU' => 'Immortalis-G925',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '512GB 16GB RAM · UFS 4.0',
                    ],
                    'MAIN CAMERA' => [
                        'Triple (ZEISS)' => '50 MP Sony LYT-818 (f/1.6, OIS) + 200 MP ZEISS APO (f/2.7, 3.7x periscope, macro, OIS) + 50 MP (ultrawide)',
                        'Features' => 'Zeiss T* lens coating, Laser AF, 3D LUT, 135mm portrait mode',
                        'Video' => '8K@30fps, 4K@30/60/120fps, 10-bit Log, Dolby Vision HDR',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '32 MP, f/2.0, 20mm (ultrawide)',
                        'Video' => '4K@30/60fps',
                    ],
                    'COMMS' => [
                        'WLAN / BT' => 'Wi-Fi 7, Bluetooth 5.4, aptX HD, LHDC 5, NFC, IR Blaster',
                        'USB' => 'USB Type-C 3.2 Gen 1, OTG',
                    ],
                    'FEATURES' => [
                        'Sensors' => '3D Ultrasonic single-point fingerprint, gyro, compass, color spectrum',
                    ],
                    'BATTERY' => [
                        'Type' => 'Si/C Li-Ion 6000 mAh (semi-solid state)',
                        'Charging' => '90W wired FlashCharge, 30W wireless charging',
                    ],
                    'MISC' => [
                        'Colors' => 'Titanium Gray, Cosmos Black, Moonlight White, Sapphire Blue',
                    ],
                ]),
                'target_views' => 14,
                'palette' => [29, 78, 216],
                'images_count' => 2,
            ],
            [
                'name' => 'Nothing Phone (3a) Pro',
                'brand' => 'Nothing',
                'sku' => 'NTH-3AP-256',
                'price' => '45999.00',
                'discount_price' => '43499.00',
                'stock_quantity' => 16,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.77" AMOLED 120Hz · Snapdragon 7s Gen 3 · 12GB/256GB · 50MP Periscope · 5000mAh',
                'ram' => '12 GB',
                'storage' => '256 GB',
                'display' => '6.77" Flexible AMOLED 120Hz',
                'processor' => 'Snapdragon 7s Gen 3',
                'camera' => '50MP + 50MP 3x Periscope + 8MP',
                'battery' => '5000 mAh, 50W Fast Charge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2025, March 04',
                        'Status' => 'Available · Unofficial Global/Indian Sealed',
                    ],
                    'BODY' => [
                        'Dimensions' => '163.5 x 77.5 x 8.4 mm',
                        'Weight' => '211 g',
                        'Build' => 'Panda Glass front, transparent glass back, Glyph LED lights (26 zones), Essential Key',
                        'Protection' => 'IP64 dust and splash resistant',
                    ],
                    'DISPLAY' => [
                        'Type' => 'AMOLED, 1B colors, 120Hz, HDR10+, 3000 nits (peak)',
                        'Size' => '6.77 inches (~88.0% screen-to-body ratio)',
                        'Resolution' => '1080 x 2392 pixels (~387 ppi) · 2160Hz PWM dimming',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, Nothing OS 3.1 (3 OS + 6 years security updates)',
                        'Chipset' => 'Qualcomm SM7635 Snapdragon 7s Gen 3 (4 nm)',
                        'CPU' => 'Octa-core (1x2.5 GHz A720 + 3x2.4 GHz + 4x1.8 GHz)',
                        'GPU' => 'Adreno 710',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 12GB RAM · UFS 2.2',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '50 MP f/1.9 (wide, OIS) + 50 MP Sony LYT-600 (3x periscope, 60x ultra zoom, OIS) + 8 MP (120° ultrawide)',
                        'Features' => 'TrueLens Engine 3.0, Ultra XDR, LED flash',
                        'Video' => '4K@30fps, 1080p@30/60/120fps, gyro-EIS',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '50 MP, f/2.2 (wide)',
                        'Video' => '4K@30fps',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with stereo speakers',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN / BT' => 'Wi-Fi 6, Bluetooth 5.4, NFC, eSIM support',
                        'USB' => 'USB Type-C 2.0, OTG',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 5000 mAh',
                        'Charging' => '50W wired (50% in 19 min, 100% in 56 min)',
                    ],
                    'MISC' => [
                        'Colors' => 'Black, Gray',
                    ],
                ]),
                'target_views' => 12,
                'palette' => [39, 39, 42],
                'images_count' => 2,
            ],
            [
                'name' => 'Redmi Note 14 Pro+ 5G',
                'brand' => 'Xiaomi',
                'sku' => 'XIA-RN14PP-256',
                'price' => '42999.00',
                'discount_price' => '39999.00',
                'stock_quantity' => 28,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.67" 1.5K Curved AMOLED · Snapdragon 7s Gen 3 · 12GB/256GB · 200MP · 5110mAh',
                'ram' => '12 GB',
                'storage' => '256 GB',
                'display' => '6.67" 1.5K 120Hz Curved AMOLED',
                'processor' => 'Snapdragon 7s Gen 3',
                'camera' => '200MP OIS + 8MP + 2MP',
                'battery' => '5110 mAh, 120W HyperCharge',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2025, January 10 (Global)',
                        'Status' => 'Available · Unofficial Global Sealed Box',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.5 x 74.7 x 8.8 mm',
                        'Weight' => '210 g',
                        'Build' => 'Gorilla Glass Victus 2 front, Gorilla Glass 7i / Eco-leather back, All-Star Armor aluminum core',
                        'Protection' => 'IP68 dust/water resistant (up to 1.5m for 30 min)',
                    ],
                    'DISPLAY' => [
                        'Type' => 'AMOLED, 68B colors, 120Hz, Dolby Vision, HDR10+, 3000 nits (peak)',
                        'Size' => '6.67 inches (~88.5% screen-to-body ratio)',
                        'Resolution' => '1220 x 2712 pixels (~446 ppi) · 1920Hz PWM',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 14/15, HyperOS',
                        'Chipset' => 'Qualcomm SM7635 Snapdragon 7s Gen 3 (4 nm)',
                        'CPU' => 'Octa-core (1x2.5 GHz + 3x2.4 GHz + 4x1.8 GHz)',
                        'GPU' => 'Adreno 710',
                    ],
                    'MEMORY' => [
                        'Card slot' => 'No',
                        'Internal' => '256GB 12GB RAM · UFS 2.2',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '200 MP f/1.7 (wide, 1/1.4", OIS) + 8 MP (ultrawide) + 2 MP (macro)',
                        'Video' => '4K@24/30fps, 1080p@30/60/120fps, OIS + EIS',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '20 MP, f/2.2 (wide)',
                        'Video' => '1080p@30/60fps',
                    ],
                    'SOUND' => [
                        'Loudspeaker' => 'Yes, with Dolby Atmos stereo speakers',
                        '3.5mm jack' => 'No',
                    ],
                    'COMMS' => [
                        'WLAN / BT' => 'Wi-Fi 6e, Bluetooth 5.4, NFC, Infrared Port, USB Type-C 2.0',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 5110 mAh',
                        'Charging' => '120W wired HyperCharge (100% in ~22 min) · 120W adapter in box',
                    ],
                    'MISC' => [
                        'Colors' => 'Midnight Black, Frost Blue, Lavender Purple',
                    ],
                ]),
                'target_views' => 11,
                'palette' => [109, 40, 217],
                'images_count' => 2,
            ],
            [
                'name' => 'iPhone 15 (Refurbished)',
                'brand' => 'Apple',
                'sku' => 'APL-15REF-128',
                'price' => '82999.00',
                'discount_price' => '78999.00',
                'stock_quantity' => 6,
                'status' => PhoneStatus::Published,
                'condition' => PhoneCondition::Refurbished,
                'is_featured' => false,
                'short_specification' => '6.1" Super Retina XDR · A16 Bionic · 6GB/128GB · 48MP Main · USB-C',
                'ram' => '6 GB',
                'storage' => '128 GB',
                'display' => '6.1" Super Retina XDR OLED',
                'processor' => 'Apple A16 Bionic',
                'camera' => '48MP + 12MP Ultra Wide',
                'battery' => '3349 mAh, 20W + MagSafe',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / CDMA / HSPA / EVDO / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2023, September 12',
                        'Status' => 'Certified Refurbished · 95%+ Battery Health · 6-Month Store Warranty',
                    ],
                    'BODY' => [
                        'Dimensions' => '147.6 x 71.6 x 7.8 mm',
                        'Weight' => '171 g',
                        'Build' => 'Ceramic Shield front, color-infused glass back, aluminum frame · Dynamic Island',
                        'Protection' => 'IP68 dust/water resistant (6m for 30 min)',
                    ],
                    'DISPLAY' => [
                        'Type' => 'Super Retina XDR OLED, HDR10, Dolby Vision, 2000 nits (peak)',
                        'Size' => '6.1 inches (~86.4% screen-to-body ratio)',
                        'Resolution' => '1179 x 2556 pixels (~461 ppi)',
                    ],
                    'PLATFORM' => [
                        'OS' => 'iOS 17, upgradable to iOS 18',
                        'Chipset' => 'Apple A16 Bionic (4 nm)',
                        'CPU' => 'Hexa-core (2x3.46 GHz + 4x2.02 GHz)',
                        'GPU' => 'Apple GPU (5-core graphics)',
                    ],
                    'MEMORY' => [
                        'Internal' => '128GB 6GB RAM · NVMe',
                    ],
                    'MAIN CAMERA' => [
                        'Dual' => '48 MP f/1.6 (wide, sensor-shift OIS, 2x optical-quality crop) + 12 MP f/2.4 (ultrawide)',
                        'Video' => '4K@24/25/30/60fps, Cinematic mode, Dolby Vision HDR',
                    ],
                    'SELFIE CAMERA' => [
                        'Single' => '12 MP f/1.9 + SL 3D Face ID',
                        'Video' => '4K@24/25/30/60fps',
                    ],
                    'COMMS' => [
                        'WLAN / BT' => 'Wi-Fi 6, Bluetooth 5.3, NFC, UWB gen 2, USB Type-C 2.0',
                    ],
                    'BATTERY' => [
                        'Type' => 'Li-Ion 3349 mAh (95%+ verified health)',
                        'Charging' => 'Wired PD2.0 (50% in 30 min), 15W MagSafe wireless, 15W Qi2',
                    ],
                    'MISC' => [
                        'Colors' => 'Black, Blue, Green, Yellow, Pink',
                    ],
                ]),
                'target_views' => 9,
                'palette' => [71, 85, 105],
                'images_count' => 2,
            ],
            [
                'name' => 'Realme GT 7 Pro',
                'brand' => 'Realme',
                'sku' => 'RLM-GT7P-256',
                'price' => '79999.00',
                'discount_price' => null,
                'stock_quantity' => 0,
                'status' => PhoneStatus::OutOfStock,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.78" Eco2 OLED Plus 120Hz · Snapdragon 8 Elite · 12GB/256GB · 50MP 3x · 6500mAh',
                'ram' => '12 GB',
                'storage' => '256 GB',
                'display' => '6.78" Samsung Eco2 OLED 120Hz',
                'processor' => 'Snapdragon 8 Elite',
                'camera' => '50MP + 50MP 3x + 8MP',
                'battery' => '6500 mAh, 120W SuperVOOC',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                        'Speed' => 'HSPA, LTE, 5G',
                    ],
                    'LAUNCH' => [
                        'Announced' => '2024, November 04',
                        'Status' => 'Awaiting next shipment restock',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.5 x 76.9 x 8.6 mm',
                        'Weight' => '222.8 g',
                        'Build' => 'Gorilla Glass 7i front, aluminum frame, Mars Design glass back',
                        'Protection' => 'IP68 & IP69 dust/water resistant + Underwater photography mode',
                    ],
                    'DISPLAY' => [
                        'Type' => 'Samsung Eco2 LTPO OLED, 1B colors, 120Hz, Dolby Vision, HDR10+, 6500 nits (peak)',
                        'Size' => '6.78 inches',
                        'Resolution' => '1264 x 2780 pixels (~450 ppi)',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, Realme UI 6.0',
                        'Chipset' => 'Qualcomm Snapdragon 8 Elite (3 nm)',
                        'GPU' => 'Adreno 830',
                    ],
                    'MEMORY' => [
                        'Internal' => '256GB 12GB RAM · UFS 4.0',
                    ],
                    'MAIN CAMERA' => [
                        'Triple' => '50 MP IMX906 (wide, OIS) + 50 MP IMX882 (3x periscope, OIS) + 8 MP (ultrawide)',
                        'Video' => '8K@24fps, 4K@30/60fps',
                    ],
                    'BATTERY' => [
                        'Type' => 'Si/C 6500 mAh Titan Battery',
                        'Charging' => '120W wired SuperVOOC (50% in 13 min, 100% in 37 min)',
                    ],
                ]),
                'target_views' => 7,
                'palette' => [217, 119, 6],
                'images_count' => 2,
            ],
            [
                'name' => 'Find X8 Pro (Upcoming Draft)',
                'brand' => 'Oppo',
                'sku' => 'OPP-FX8P-512',
                'price' => '112000.00',
                'discount_price' => null,
                'stock_quantity' => 4,
                'status' => PhoneStatus::Draft,
                'condition' => PhoneCondition::BrandNew,
                'is_featured' => false,
                'short_specification' => '6.78" Micro-Curved AMOLED · Dimensity 9400 · 16GB/512GB · Dual Periscope · 5910mAh',
                'ram' => '16 GB',
                'storage' => '512 GB',
                'display' => '6.78" LTPO AMOLED 120Hz',
                'processor' => 'MediaTek Dimensity 9400',
                'camera' => '50MP Quad Hasselblad Dual Periscope',
                'battery' => '5910 mAh, 80W SuperVOOC',
                'detailed_specification' => $this->buildGsmSpecSheet([
                    'NETWORK' => [
                        'Technology' => 'GSM / HSPA / LTE / 5G',
                    ],
                    'BODY' => [
                        'Dimensions' => '162.3 x 76.7 x 8.2 mm · 215 g · IP68/IP69',
                    ],
                    'DISPLAY' => [
                        'Type' => '6.78" Micro-Curved LTPO AMOLED, 120Hz, Dolby Vision, 4500 nits peak',
                    ],
                    'PLATFORM' => [
                        'OS' => 'Android 15, ColorOS 15',
                        'Chipset' => 'MediaTek Dimensity 9400 (3 nm)',
                    ],
                    'MAIN CAMERA' => [
                        'Quad (Hasselblad)' => '50 MP wide + 50 MP 3x periscope + 50 MP 6x periscope + 50 MP ultrawide',
                    ],
                    'BATTERY' => [
                        'Type' => 'Si/C 5910 mAh · 80W SuperVOOC + 50W AirVOOC wireless',
                    ],
                ]),
                'target_views' => 4,
                'palette' => [5, 150, 105],
                'images_count' => 2,
            ],
        ];

        $hasSeededVisits = SiteVisit::query()->count() >= 20 || Phone::query()->sum('views_count') > 0;

        foreach ($catalog as $index => $item) {
            $slug = Str::slug("{$item['brand']} {$item['name']}");

            $phone = Phone::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'created_by' => $admin?->id,
                    'name' => $item['name'],
                    'brand' => $item['brand'],
                    'sku' => $item['sku'],
                    'price' => $item['price'],
                    'discount_price' => $item['discount_price'],
                    'currency' => 'BDT',
                    'stock_quantity' => $item['stock_quantity'],
                    'status' => $item['status'],
                    'condition' => $item['condition'],
                    'is_featured' => $item['is_featured'],
                    'short_specification' => $item['short_specification'],
                    'ram' => $item['ram'],
                    'storage' => $item['storage'],
                    'display' => $item['display'],
                    'processor' => $item['processor'],
                    'camera' => $item['camera'],
                    'battery' => $item['battery'],
                    'detailed_specification' => $this->injectCameraSensors($item['sku'], $item['detailed_specification']),
                ],
            );

            $hasOnlyPlaceholders = $phone->images()->where('path', 'like', '%/sample-%')->exists();
            if ($phone->images()->count() < 2 || $hasOnlyPlaceholders) {
                $this->seedImages($phone, $item['images_count'], $item['palette']);
            }

            if ($phone->shops()->count() === 0) {
                $this->seedShopReferences($phone, $shops, $index);
            }

            if (! $hasSeededVisits) {
                $this->seedVisitsForPhone($phone, $item['target_views'], $index);
            }
        }

        if (! $hasSeededVisits) {
            $this->seedGeneralCatalogVisits();
        }

        Cache::flush();
    }

    /**
     * @param  array{0: int, 1: int, 2: int}  $palette
     */
    private function seedImages(Phone $phone, int $count, array $palette): void
    {
        $angles = ['Front & Back', 'Gallery View', 'Angle View'];
        $remoteUrls = self::REAL_PHOTO_URLS[$phone->sku ?? ''] ?? [];
        $downloadedPaths = [];

        if (! app()->environment('testing') && $remoteUrls !== []) {
            foreach ($remoteUrls as $i => $url) {
                try {
                    $response = Http::withHeaders([
                        'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                        'Referer' => 'https://www.gsmarena.com/',
                    ])->timeout(15)->get($url);

                    if ($response->successful() && strlen($response->body()) > 1000) {
                        $path = "phones/{$phone->id}/photo-{$i}.jpg";
                        Storage::disk('public')->put($path, $response->body());
                        $downloadedPaths[] = [
                            'path' => $path,
                            'angle' => $angles[$i] ?? "View {$i}",
                        ];
                    }
                } catch (\Throwable) {
                    // Fallback handled below if downloads fail offline.
                }
            }
        }

        if ($downloadedPaths !== []) {
            foreach ($phone->images()->get() as $existing) {
                Storage::disk($existing->disk)->delete($existing->path);
                $existing->delete();
            }

            foreach ($downloadedPaths as $i => $item) {
                $phone->images()->create([
                    'path' => $item['path'],
                    'disk' => 'public',
                    'alt_text' => "{$phone->brand} {$phone->name} - {$item['angle']}",
                    'sort_order' => $i,
                    'is_primary' => $i === 0,
                ]);
            }

            return;
        }

        if ($phone->images()->count() >= 2) {
            return;
        }

        for ($i = 0; $i < $count; $i++) {
            $angle = $angles[$i] ?? "View {$i}";
            $path = "phones/{$phone->id}/sample-{$i}.png";
            $pngBytes = $this->renderPlaceholderPng(
                brand: $phone->brand,
                name: $phone->name,
                subtitle: $angle,
                rgb: [
                    max(15, min(230, $palette[0] + ($i * 22))),
                    max(15, min(230, $palette[1] + ($i * 16))),
                    max(15, min(230, $palette[2] + ($i * 12))),
                ],
            );

            Storage::disk('public')->put($path, $pngBytes);

            $phone->images()->create([
                'path' => $path,
                'disk' => 'public',
                'alt_text' => "{$phone->brand} {$phone->name} - {$angle}",
                'sort_order' => $i,
                'is_primary' => $i === 0,
            ]);
        }
    }

    /**
     * @param  Collection<int, Shop>  $shops
     */
    private function seedShopReferences(Phone $phone, Collection $shops, int $seedIndex): void
    {
        $takeCount = min($shops->count(), 2 + ($seedIndex % 3));
        $selected = $shops->slice($seedIndex % $shops->count(), $takeCount);

        if ($selected->count() < 2 && $shops->count() >= 2) {
            $selected = $shops->take(2);
        }

        $baseEffective = (float) $phone->effectivePrice();
        $syncData = [];

        foreach ($selected->values() as $offset => $shop) {
            $delta = $offset * 1200;
            $shopPrice = number_format($baseEffective + $delta, 2, '.', '');
            $host = $shop->website_url ? rtrim($shop->website_url, '/') : 'https://shop.example.com';

            $syncData[$shop->id] = [
                'shop_price' => $shopPrice,
                'product_url' => "{$host}/products/{$phone->slug}",
                'in_stock' => $phone->status !== PhoneStatus::OutOfStock,
                'notes' => $offset === 0 ? 'Official Brand Warranty' : 'Express Delivery Available',
            ];
        }

        $phone->shops()->sync($syncData);
    }

    private function seedVisitsForPhone(Phone $phone, int $targetViews, int $seedIndex): void
    {
        $now = CarbonImmutable::now('UTC');
        $rows = [];

        for ($i = 0; $i < $targetViews; $i++) {
            $dayOffset = ($i + $seedIndex) % 7;
            $visitedAt = $now->subDays($dayOffset)->subMinutes(($i * 17) % 720);
            $visitorNumber = 1 + (($i + ($seedIndex * 3)) % max(4, (int) ceil($targetViews * 0.65)));

            $rows[] = [
                'phone_id' => $phone->id,
                'visitor_hash' => hash('sha256', "sample-visitor-{$visitorNumber}"),
                'ip_address' => '103.45.'.(10 + ($visitorNumber % 200)).'.'.(20 + ($i % 180)),
                'user_agent' => 'ExpoApp/1.0 (PhonePrice Mobile)',
                'path' => "/api/v1/phones/{$phone->slug}",
                'referer' => null,
                'visited_date' => $visitedAt->toDateString(),
                'created_at' => $visitedAt->toDateTimeString(),
            ];
        }

        if ($rows !== []) {
            SiteVisit::query()->insert($rows);
            $phone->update(['views_count' => $targetViews]);
        }
    }

    private function seedGeneralCatalogVisits(): void
    {
        $now = CarbonImmutable::now('UTC');
        $rows = [];

        for ($i = 0; $i < 35; $i++) {
            $dayOffset = $i % 7;
            $visitedAt = $now->subDays($dayOffset)->subMinutes($i * 23);
            $visitorNumber = 1 + ($i % 18);

            $rows[] = [
                'phone_id' => null,
                'visitor_hash' => hash('sha256', "catalog-visitor-{$visitorNumber}"),
                'ip_address' => '103.48.'.(20 + $visitorNumber).'.'.(10 + $i),
                'user_agent' => 'ExpoApp/1.0 (PhonePrice Mobile)',
                'path' => '/api/v1/phones',
                'referer' => null,
                'visited_date' => $visitedAt->toDateString(),
                'created_at' => $visitedAt->toDateTimeString(),
            ];
        }

        SiteVisit::query()->insert($rows);
    }

    private function injectCameraSensors(string $sku, string $specSheet): string
    {
        $sensors = self::CAMERA_SENSORS_BY_SKU[$sku] ?? null;
        if ($sensors === null || str_contains($specSheet, '[CAMERA SENSORS]')) {
            return $specSheet;
        }

        $sensorBlock = $this->buildGsmSpecSheet(['CAMERA SENSORS' => $sensors]);

        foreach (['[SOUND]', '[COMMS]', '[FEATURES]', '[BATTERY]', '[MISC]'] as $anchor) {
            if (str_contains($specSheet, $anchor)) {
                return str_replace($anchor, $sensorBlock."\n".$anchor, $specSheet);
            }
        }

        return $specSheet."\n".$sensorBlock;
    }

    /**
     * @param  array<string, array<string, string>>  $sections
     */
    private function buildGsmSpecSheet(array $sections): string
    {
        $lines = [];

        foreach ($sections as $sectionTitle => $rows) {
            $lines[] = '['.strtoupper($sectionTitle).']';
            foreach ($rows as $label => $value) {
                $lines[] = "{$label}: {$value}";
            }
        }

        return implode("\n", $lines);
    }

    /**
     * @param  array{0: int, 1: int, 2: int}  $rgb
     */
    private function renderPlaceholderPng(string $brand, string $name, string $subtitle, array $rgb): string
    {
        $width = 640;
        $height = 480;
        $img = imagecreatetruecolor($width, $height);

        $bg = imagecolorallocate($img, $rgb[0], $rgb[1], $rgb[2]);
        $accent = imagecolorallocate($img, min(255, $rgb[0] + 35), min(255, $rgb[1] + 35), min(255, $rgb[2] + 35));
        $white = imagecolorallocate($img, 255, 255, 255);
        $muted = imagecolorallocate($img, 226, 232, 240);

        imagefill($img, 0, 0, $bg);
        imagefilledrectangle($img, 36, 36, $width - 36, $height - 36, $accent);
        imagerectangle($img, 36, 36, $width - 36, $height - 36, $white);

        imagestring($img, 5, 64, 150, strtoupper($brand), $muted);
        imagestring($img, 5, 64, 195, Str::limit($name, 34), $white);
        imagestring($img, 4, 64, 245, $subtitle, $muted);

        ob_start();
        imagepng($img);
        $data = (string) ob_get_clean();
        imagedestroy($img);

        return $data;
    }
}
