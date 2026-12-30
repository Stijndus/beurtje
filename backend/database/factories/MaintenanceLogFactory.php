<?php

namespace Database\Factories;

use App\Models\MaintenanceLog;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<MaintenanceLog> */
class MaintenanceLogFactory extends Factory
{
    public function definition(): array
    {
        return [
            'vehicle_id' => Vehicle::factory(),
            'performed_on' => today(),
            'odometer' => 50000,
            'cost_cents' => 25000,
            'title' => 'Grote beurt',
            'notes' => null,
            'is_service' => true,
        ];
    }
}
