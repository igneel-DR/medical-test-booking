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
        Schema::table('patient_results', function (Blueprint $table) {
            if (!Schema::hasColumn('patient_results', 'processing_status')) {
                $table->enum('processing_status', ['pending', 'in_progress', 'completed'])
                      ->default('pending')
                      ->after('status');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patient_results', function (Blueprint $table) {
            if (Schema::hasColumn('patient_results', 'processing_status')) {
                $table->dropColumn('processing_status');
            }
        });
    }
}; 