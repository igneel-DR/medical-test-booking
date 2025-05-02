<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_results', function (Blueprint $table) {
            $table->id();
            $table->string('test_name');
            $table->string('lab_name');
            $table->foreignId('patient_id')->constrained('users')->onDelete('cascade');
            $table->datetime('collection_date');
            $table->datetime('report_date');
            $table->enum('status', ['normal', 'abnormal']);
            $table->string('doctor_name');
            $table->text('summary')->nullable();
            $table->text('recommendations')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('test_parameters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('test_result_id')->constrained('patient_results')->onDelete('cascade');
            $table->string('name');
            $table->string('value');
            $table->string('unit');
            $table->string('reference_range');
            $table->enum('status', ['normal', 'abnormal', 'critical']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('test_parameters');
        Schema::dropIfExists('patient_results');
    }
};