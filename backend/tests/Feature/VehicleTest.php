<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VehicleTest extends TestCase
{
    use RefreshDatabase;

    private const LOG = ['performed_on' => '2026-01-31', 'odometer' => 60000, 'cost_cents' => 12345, 'title' => 'Beurt', 'is_service' => true];

    public function test_guests_are_refused(): void
    {
        $this->getJson('/api/vehicles')->assertUnauthorized();
        $this->get('/api/vehicles')->assertUnauthorized();
    }

    public function test_vehicle_crud(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum');

        $id = $this->postJson('/api/vehicles', ['name' => 'Golf', 'odometer' => 1000])->assertCreated()
            ->assertJsonPath('next_service.status', 'none')->json('id');
        $this->putJson("/api/vehicles/$id", ['name' => 'Polo', 'odometer' => 2000, 'service_interval_km' => 15000])
            ->assertOk()->assertJsonPath('next_service.status', 'unknown');
        $this->getJson('/api/vehicles')->assertJsonCount(1)->assertJsonPath('0.name', 'Polo');
        $this->deleteJson("/api/vehicles/$id")->assertNoContent();
        $this->getJson("/api/vehicles/$id")->assertNotFound();
    }

    public function test_other_users_vehicles_and_logs_are_hidden(): void
    {
        $log = MaintenanceLog::factory()->create();
        $mine = Vehicle::factory()->create();
        $this->actingAs($mine->user, 'sanctum');
        $theirs = "/api/vehicles/{$log->vehicle_id}";

        $this->getJson('/api/vehicles')->assertJsonCount(1);
        $this->getJson($theirs)->assertNotFound();
        $this->putJson($theirs, ['name' => 'x', 'odometer' => 1])->assertNotFound();
        $this->deleteJson($theirs)->assertNotFound();
        $this->getJson("$theirs/logs")->assertNotFound();
        $this->postJson("$theirs/logs", self::LOG)->assertNotFound();
        $this->putJson("/api/vehicles/{$mine->id}/logs/{$log->id}", self::LOG)->assertNotFound();
        $this->deleteJson("/api/vehicles/{$mine->id}/logs/{$log->id}")->assertNotFound();
        $this->assertModelExists($log);
    }

    public function test_logging_a_service_raises_mileage_and_sets_next_service(): void
    {
        $this->travelTo('2026-02-01 12:00');
        $vehicle = Vehicle::factory()->create(['service_interval_months' => 1]);
        $this->actingAs($vehicle->user, 'sanctum');

        $log = $this->postJson("/api/vehicles/{$vehicle->id}/logs", self::LOG)->assertCreated()->json('id');
        $this->getJson("/api/vehicles/{$vehicle->id}")
            ->assertJsonPath('odometer', 60000)
            ->assertJsonPath('next_service', ['status' => 'soon', 'date' => '2026-02-28', 'odometer' => 75000]);

        $this->putJson("/api/vehicles/{$vehicle->id}/logs/$log", ['odometer' => 100] + self::LOG)->assertOk();
        $this->assertSame(60000, $vehicle->fresh()->odometer);
        $this->deleteJson("/api/vehicles/{$vehicle->id}/logs/$log")->assertNoContent();
        $this->getJson("/api/vehicles/{$vehicle->id}/logs")->assertExactJson([]);
    }

    public function test_future_date_and_negative_cost_are_rejected(): void
    {
        $vehicle = Vehicle::factory()->create();
        $this->actingAs($vehicle->user, 'sanctum');

        $this->postJson("/api/vehicles/{$vehicle->id}/logs", [
            'performed_on' => today()->addWeek()->toDateString(), 'cost_cents' => -1,
        ] + self::LOG)->assertJsonValidationErrors(['performed_on', 'cost_cents']);
    }
}
