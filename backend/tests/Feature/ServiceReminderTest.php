<?php

namespace Tests\Feature;

use App\Models\MaintenanceLog;
use App\Models\Vehicle;
use App\Notifications\ServiceDue;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ServiceReminderTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('statuses')]
    public function test_status(string $expected, int $daysUntilDue, int $odometer): void
    {
        // Interval: 12 months or 15,000 km, last service at 50,000 km.
        $vehicle = Vehicle::factory()->create(['odometer' => $odometer]);
        MaintenanceLog::factory()->for($vehicle)->create([
            'performed_on' => today()->addDays($daysUntilDue)->subMonthsNoOverflow(12),
        ]);
        // A later repair must not restart the interval.
        MaintenanceLog::factory()->for($vehicle)->create(['is_service' => false]);

        $this->assertSame($expected, $vehicle->nextService()['status']);
    }

    public static function statuses(): array
    {
        return [
            'far away' => ['ok', 200, 50000],
            'within a month' => ['soon', 20, 50000],
            'due today' => ['soon', 0, 50000],
            'date passed' => ['overdue', -2, 50000],
            'almost at mileage' => ['soon', 200, 64000],
            'mileage reached' => ['overdue', 200, 65000],
        ];
    }

    public function test_each_reminder_is_sent_once_and_restarts_after_a_service(): void
    {
        Notification::fake();
        $vehicle = Vehicle::factory()->create(['odometer' => 64500]);
        MaintenanceLog::factory()->for($vehicle)->create();

        $this->artisan('reminders:send');
        $this->artisan('reminders:send');
        Notification::assertSentToTimes($vehicle->user, ServiceDue::class, 1);

        $vehicle->update(['odometer' => 65500]);
        $this->artisan('reminders:send');
        Notification::assertSentToTimes($vehicle->user, ServiceDue::class, 2);

        MaintenanceLog::factory()->for($vehicle)->create(['odometer' => 65500]);
        $this->artisan('reminders:send');
        $this->assertNull($vehicle->fresh()->reminded_status);

        $vehicle->update(['odometer' => 80000]);
        $this->artisan('reminders:send');
        Notification::assertSentToTimes($vehicle->user, ServiceDue::class, 3);
    }

    public function test_mail_is_dutch_and_links_to_the_vehicle(): void
    {
        $vehicle = Vehicle::factory()->create();
        $html = (string) (new ServiceDue($vehicle, ['status' => 'soon', 'date' => '2027-03-01', 'odometer' => 65000]))
            ->toMail($vehicle->user)->render();

        $this->assertStringContainsString('op 1 maart 2027 of bij 65.000 km', $html);
        $this->assertStringContainsString("/voertuigen/{$vehicle->id}", $html);
        $this->assertStringContainsString('Groet,', $html);
        $this->assertStringNotContainsString('having trouble', $html);
    }
}
