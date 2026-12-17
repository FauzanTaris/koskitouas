<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->string('city')->index();
            $table->string('district')->nullable()->index();
            $table->string('address')->nullable();
            $table->text('description')->nullable();
            $table->unsignedBigInteger('price')->default(0)->index();
            $table->decimal('rating', 3, 2)->default(0);
            $table->unsignedInteger('reviews')->default(0);
            $table->unsignedInteger('total_rooms')->default(0);
            $table->unsignedInteger('available_rooms')->default(0);
            $table->string('campuses')->nullable();
            $table->json('payload');
            $table->timestamps();
        });

        Schema::create('auth_tokens', function (Blueprint $table) {
            $table->string('token')->primary();
            $table->string('email')->index();
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('user_states', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->json('state');
            $table->timestamp('updated_at')->nullable();
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('property_id')->index();
            $table->string('author')->nullable();
            $table->string('email')->nullable();
            $table->unsignedTinyInteger('rating')->default(5);
            $table->text('text');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('property_id')->nullable()->index();
            $table->string('room_id')->nullable();
            $table->string('email')->nullable()->index();
            $table->string('status')->nullable();
            $table->string('source')->default('user')->index();
            $table->json('payload');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('app_settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->json('value');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('properties');
        Schema::dropIfExists('auth_tokens');
        Schema::dropIfExists('user_states');
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('app_settings');
    }
};
