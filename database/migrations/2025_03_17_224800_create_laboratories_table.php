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
        Schema::create('laboratories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('address');
            $table->enum("status", ["active", "inactive", "pending"])->default("inactive");
            $table->integer('testsAvailable');
            $table->integer('totalTests');
            $table->integer('appointmentsToday');
            $table->integer('staffCount');
            $table->float('rating');
            $table->string('lastUpdated');
            $table->string('image');
            $table->set('testCategories', ["Blood", "Urine", "Imaging", "Genetic", "Pathology", "Specialized", "Rapid Tests"]);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('laboratories');
    }
};
