<?php

namespace App\Console\Commands;

use App\Models\Vehicle;
use App\Notifications\ServiceDue;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Throwable;

#[Signature('reminders:send')]
#[Description('E-mail owners whose vehicle is due for a service')]
class SendServiceReminders extends Command
{
    public function handle(): int
    {
        $sent = 0;
        $failed = 0;

        foreach (Vehicle::with(['user', 'lastService'])->lazyById() as $vehicle) {
            $next = $vehicle->nextService();
            $status = in_array($next['status'], ['soon', 'overdue'], true) ? $next['status'] : null;

            if ($status === $vehicle->reminded_status) {
                continue;
            }

            try {
                if ($status) {
                    $vehicle->user->notify(new ServiceDue($vehicle, $next));
                    $sent++;
                }

                $vehicle->forceFill(['reminded_status' => $status])->save();
            } catch (Throwable $e) {
                // One bad address must not stop the rest; this one is retried tomorrow.
                report($e);
                $failed++;
            }
        }

        $this->info("Sent: {$sent}, failed: {$failed}");

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
