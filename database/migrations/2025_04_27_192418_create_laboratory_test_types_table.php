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
        if (!Schema::hasTable('laboratory_test_types')) {
            Schema::create('laboratory_test_types', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('laboratory_id');
                $table->unsignedBigInteger('test_type_id');
                $table->decimal('price', 10, 2)->nullable();
                $table->timestamps();

                // Make sure a laboratory can't have the same test type twice
                $table->unique(['laboratory_id', 'test_type_id']);

                // Add foreign keys if the referenced tables exist
                if (Schema::hasTable('laboratories')) {
                    $table->foreign('laboratory_id')->references('id')->on('laboratories')->onDelete('cascade');
                }

                if (Schema::hasTable('test_types')) {
                    $table->foreign('test_type_id')->references('id')->on('test_types')->onDelete('cascade');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('laboratory_test_types');
    }
};
