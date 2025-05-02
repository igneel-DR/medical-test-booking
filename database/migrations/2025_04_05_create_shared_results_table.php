<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('shared_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('result_id')->constrained('patient_results')->onDelete('cascade');
            $table->string('share_code', 6)->unique();
            $table->timestamp('expires_at');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('shared_results');
    }
}; 