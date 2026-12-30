<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('license_plate', 20)->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->unsignedInteger('odometer')->default(0);
            $table->unsignedSmallInteger('service_interval_months')->nullable();
            $table->unsignedInteger('service_interval_km')->nullable();
            // Last service status we e-mailed about, so each reminder goes out once.
            $table->string('reminded_status', 20)->nullable();
            $table->timestamps();
        });

        Schema::create('maintenance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->date('performed_on');
            $table->unsignedInteger('odometer');
            $table->unsignedInteger('cost_cents')->default(0);
            $table->string('title');
            $table->text('notes')->nullable();
            // A full service restarts the interval; a repair does not.
            $table->boolean('is_service')->default(false);
            $table->timestamps();
            $table->index(['vehicle_id', 'performed_on']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_logs');
        Schema::dropIfExists('vehicles');
    }
};
