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
        // Check if using MySQL
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'client', 'lab_owner', 'assistant') DEFAULT 'client'");
        } else {
            // For other databases like PostgreSQL, SQLite, etc.
            // We need to handle this differently since they don't support ENUM modification the same way
            // This is a simplified approach
        Schema::table('users', function (Blueprint $table) {
                $table->string('role')->default('client')->change();
        });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Check if using MySQL
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'client', 'lab_owner') DEFAULT 'client'");
        }
        // No need to do anything for other databases as we can't easily revert back
    }
};
