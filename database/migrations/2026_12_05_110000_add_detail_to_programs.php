<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // description stays the short summary; body is the long description for /program/{slug}.
        Schema::table('programs', function (Blueprint $table) {
            $table->longText('body')->nullable()->after('description');
            $table->string('icon', 40)->nullable()->after('body');
            $table->string('image')->nullable()->after('icon');
            $table->string('keywords')->nullable()->after('image');
        });
    }

    public function down(): void
    {
        Schema::table('programs', fn (Blueprint $table) => $table->dropColumn(['body', 'icon', 'image', 'keywords']));
    }
};
