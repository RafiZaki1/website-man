<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('achievements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('holder');
            // kabupaten | kota | provinsi | nasional | internasional
            $table->string('level', 30)->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('image')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('stats_items', function (Blueprint $table) {
            $table->id();
            $table->string('value', 40);
            $table->string('label');
            // Where the number comes from, shown to visitors so every figure is checkable.
            $table->string('source_label')->nullable();
            $table->string('source_url')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            // utama (Layanan utama) | publik (Pelayanan publik)
            $table->string('group', 20)->default('utama')->index();
            $table->string('title');
            $table->string('description')->nullable();
            $table->string('url')->nullable();
            $table->string('icon', 30)->nullable();
            $table->string('tag')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            // unggulan | bidang
            $table->string('type', 20)->default('unggulan')->index();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('url')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('position')->nullable();
            $table->string('subject')->nullable();
            // guru | tendik | pimpinan
            $table->string('type', 20)->default('guru')->index();
            $table->string('photo')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('alumni', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedSmallInteger('graduation_year')->nullable();
            $table->string('current')->nullable();
            $table->text('quote')->nullable();
            $table->string('photo')->nullable();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('location')->nullable();
            $table->dateTime('starts_at')->index();
            $table->dateTime('ends_at')->nullable();
            $table->boolean('all_day')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['events', 'alumni', 'staff', 'programs', 'services', 'stats_items', 'achievements'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
