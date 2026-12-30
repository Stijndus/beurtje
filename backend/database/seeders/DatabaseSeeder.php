<?php

namespace Database\Seeders;

use App\Models\MaintenanceLog;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

/** Demo account for local development: demo@example.com / password */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create(['name' => 'Demo', 'email' => 'demo@example.com']);
        $golf = Vehicle::factory()->for($user)->create(['odometer' => 84500]);
        MaintenanceLog::factory()->for($golf)->create([
            'performed_on' => today()->subMonths(11)->subDays(10), 'odometer' => 71200, 'cost_cents' => 34995,
        ]);
        MaintenanceLog::factory()->for($golf)->create([
            'performed_on' => today()->subMonths(3), 'odometer' => 80100, 'cost_cents' => 18950,
            'title' => 'Remblokken voor vervangen', 'is_service' => false,
        ]);
    }
}
