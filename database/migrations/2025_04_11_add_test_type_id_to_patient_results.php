<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patient_results', function (Blueprint $table) {
            $table->foreignId('test_type_id')->nullable()->constrained()->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('patient_results', function (Blueprint $table) {
            $table->dropForeign(['test_type_id']);
            $table->dropColumn('test_type_id');
        });
    }
}; 