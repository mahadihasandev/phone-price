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
        Schema::create('site_visits', function (Blueprint $table): void {
            if (in_array(DB::getDriverName(), ['mariadb', 'mysql'], true)) {
                $table->engine = 'InnoDB';
                $table->charset = 'utf8mb4';
                $table->collation = 'utf8mb4_unicode_ci';
            }

            $table->id();
            $table->foreignId('phone_id')->nullable()->constrained('phones')->cascadeOnDelete()->index();
            $table->string('visitor_hash', 64)->index();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->string('path', 191)->index();
            $table->string('referer', 255)->nullable();
            $table->date('visited_date')->index();
            $table->timestamp('created_at')->nullable()->index();

            $table->index(['visited_date', 'phone_id']);
            $table->index(['visitor_hash', 'visited_date']);
            $table->index(['phone_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_visits');
    }
};
