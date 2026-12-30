<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Vehicle> */
class VehicleFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => 'Volkswagen Golf',
            'license_plate' => 'AB-123-C',
            'year' => 2018,
            'odometer' => 50000,
            'service_interval_months' => 12,
            'service_interval_km' => 15000,
        ];
    }
}
