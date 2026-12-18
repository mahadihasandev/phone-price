<?php

declare(strict_types=1);

use App\Enums\PhoneCondition;
use App\Enums\PhoneStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('phones', function (Blueprint $table): void {
            if (in_array(DB::getDriverName(), ['mariadb', 'mysql'], true)) {
                $table->engine = 'InnoDB';
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete()->index();
            $table->string('name', 191);
            $table->string('slug', 191)->unique();
            $table->string('brand', 100)->index();
            $table->string('sku', 80)->nullable()->unique();
            $table->decimal('price', 12, 2)->index();
            $table->decimal('discount_price', 12, 2)->nullable();
            $table->string('currency', 10)->default('BDT');
            $table->unsignedInteger('stock_quantity')->default(0);
            $table->string('status', 32)->default(PhoneStatus::Published->value)->index();
            $table->string('condition', 32)->default(PhoneCondition::BrandNew->value)->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->string('short_specification', 500);
            $table->string('ram', 64)->nullable();
            $table->string('storage', 64)->nullable();
            $table->string('display', 120)->nullable();
            $table->string('processor', 120)->nullable();
            $table->string('camera', 120)->nullable();
            $table->string('battery', 80)->nullable();
            $table->longText('detailed_specification');
            $table->unsignedBigInteger('views_count')->default(0)->index();
            $table->timestamps();

            $table->index('created_at');
            $table->index(['status', 'views_count']);
            $table->index(['status', 'brand', 'price']);
            $table->index(['status', 'is_featured', 'created_at']);

            if (in_array(DB::getDriverName(), ['mariadb', 'mysql'], true)) {
                $table->fullText(['name', 'brand', 'short_specification'], 'phones_search_fulltext');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('phones');
    }
};
