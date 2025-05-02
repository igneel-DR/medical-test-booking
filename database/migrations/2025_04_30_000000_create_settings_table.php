<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('group')->default('general');
            $table->string('type')->default('string');
            $table->boolean('is_public')->default(false);
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Insert default settings
        DB::table('settings')->insert([
            ['key' => 'site_name', 'value' => config('app.name'), 'group' => 'general', 'type' => 'string', 'is_public' => true, 'description' => 'Site name displayed in the browser title and emails'],
            ['key' => 'support_email', 'value' => config('mail.from.address'), 'group' => 'general', 'type' => 'string', 'is_public' => true, 'description' => 'Support email address'],
            ['key' => 'maintenance_mode', 'value' => 'false', 'group' => 'system', 'type' => 'boolean', 'is_public' => true, 'description' => 'Whether the site is in maintenance mode'],
            ['key' => 'enable_2fa', 'value' => 'false', 'group' => 'security', 'type' => 'boolean', 'is_public' => false, 'description' => 'Enable two-factor authentication for users'],
            ['key' => 'password_expiry_days', 'value' => '90', 'group' => 'security', 'type' => 'integer', 'is_public' => false, 'description' => 'Number of days after which passwords expire'],
            ['key' => 'max_login_attempts', 'value' => '5', 'group' => 'security', 'type' => 'integer', 'is_public' => false, 'description' => 'Maximum number of login attempts before lockout'],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
}; 