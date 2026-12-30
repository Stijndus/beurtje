<?php

namespace App\Notifications;

use App\Models\Vehicle;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;

class ServiceDue extends Notification
{
    /** @param array{status: string, date: ?string, odometer: ?int} $next */
    public function __construct(private Vehicle $vehicle, private array $next) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $due = array_filter([
            $this->next['date'] ? 'op '.Carbon::parse($this->next['date'])->locale('nl')->isoFormat('D MMMM YYYY') : null,
            $this->next['odometer'] ? 'bij '.number_format($this->next['odometer'], 0, ',', '.').' km' : null,
        ]);
        $overdue = $this->next['status'] === 'overdue';

        return (new MailMessage)
            ->subject($overdue
                ? "De beurt voor {$this->vehicle->name} is verlopen"
                : "{$this->vehicle->name} is bijna toe aan een beurt")
            ->greeting("Hoi {$notifiable->name},")
            ->line(($overdue ? 'De beurt is verlopen. Die stond gepland ' : 'De volgende beurt staat gepland ').implode(' of ', $due).'.')
            ->line('Klopt de kilometerstand niet meer? Werk die dan bij in Beurtje.')
            ->action('Bekijk voertuig', rtrim(config('app.frontend_url'), '/')."/voertuigen/{$this->vehicle->id}");
    }
}
