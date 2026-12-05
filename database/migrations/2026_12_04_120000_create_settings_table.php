<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->longText('value')->nullable();
            // text | textarea | color | image | url | email | tel | boolean
            $table->string('type', 20)->default('text');
            $table->string('group', 40)->default('umum')->index();
            $table->string('label');
            $table->string('help')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            // Public settings are shared to every page; private ones stay server-side.
            $table->boolean('is_public')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
