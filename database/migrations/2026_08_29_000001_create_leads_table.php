<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('niche');
            $table->string('niche_id')->default('mercados');
            $table->string('phone')->nullable();
            $table->string('phone_raw')->nullable();
            $table->boolean('has_whatsapp')->default(false);
            $table->string('email')->nullable();
            $table->string('contact_person')->nullable();
            $table->string('address')->nullable();
            $table->string('neighborhood')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->default('SP');
            $table->string('country')->default('Brasil');
            $table->float('distance_km')->default(0);
            $table->string('cnpj')->nullable();
            $table->float('rating')->default(5.0);
            $table->integer('reviews_count')->default(0);
            $table->decimal('deal_value', 12, 2)->default(0);
            $table->string('stage')->default('Prospecção');
            $table->string('source')->default('Web Scraper');
            $table->json('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }
};
