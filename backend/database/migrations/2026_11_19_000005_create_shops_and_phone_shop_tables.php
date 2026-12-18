<?php

declare(strict_types=1);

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
        Schema::create('shops', function (Blueprint $table): void {
            if (in_array(DB::getDriverName(), ['mariadb', 'mysql'], true)) {
                $table->engine = 'InnoDB';
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->string('name', 150)->index();
            $table->string('slug', 191)->unique();
            $table->string('website_url', 255)->nullable();
            $table->string('phone_number', 40)->nullable();
            $table->string('location', 191)->nullable();
            $table->boolean('is_verified')->default(true)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->index(['is_active', 'name']);
        });

        Schema::create('phone_shop', function (Blueprint $table): void {
            if (in_array(DB::getDriverName(), ['mariadb', 'mysql'], true)) {
                $table->engine = 'InnoDB';
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->foreignId('phone_id')->constrained('phones')->cascadeOnDelete()->index();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete()->index();
            $table->decimal('shop_price', 12, 2)->nullable();
            $table->string('product_url', 500)->nullable();
            $table->boolean('in_stock')->default(true)->index();
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->unique(['phone_id', 'shop_id']);
            $table->index(['shop_id', 'in_stock', 'shop_price']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('phone_shop');
        Schema::dropIfExists('shops');
    }
};
