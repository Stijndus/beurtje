<?php

namespace App\Models;

use Database\Factories\VehicleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

#[Fillable(['name', 'license_plate', 'year', 'odometer', 'service_interval_months', 'service_interval_km'])]
class Vehicle extends Model
{
    /** @use HasFactory<VehicleFactory> */
    use HasFactory;

    public const SOON_DAYS = 30;

    public const SOON_KM = 1000;

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'odometer' => 'integer',
            'service_interval_months' => 'integer',
            'service_interval_km' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<MaintenanceLog, $this> */
    public function logs(): HasMany
    {
        return $this->hasMany(MaintenanceLog::class);
    }

    /** @return HasOne<MaintenanceLog, $this> */
    public function lastService(): HasOne
    {
        return $this->logs()->one()
            ->ofMany(['performed_on' => 'max', 'id' => 'max'], fn ($query) => $query->where('is_service', true));
    }

    /**
     * When the next service is due, by date, by mileage or both.
     *
     * Status: none (no interval set), unknown (no service logged yet), ok, soon or overdue.
     *
     * @return array{status: string, date: ?string, odometer: ?int}
     */
    public function nextService(): array
    {
        if (! $this->service_interval_months && ! $this->service_interval_km) {
            return ['status' => 'none', 'date' => null, 'odometer' => null];
        }

        $last = $this->lastService;

        if (! $last) {
            return ['status' => 'unknown', 'date' => null, 'odometer' => null];
        }

        $date = $this->service_interval_months
            ? $last->performed_on->copy()->addMonthsNoOverflow($this->service_interval_months)
            : null;
        $odometer = $this->service_interval_km ? $last->odometer + $this->service_interval_km : null;
        $today = Carbon::today();

        $status = match (true) {
            $date?->lt($today), $odometer !== null && $this->odometer >= $odometer => 'overdue',
            $date?->lte($today->copy()->addDays(self::SOON_DAYS)),
            $odometer !== null && $this->odometer >= $odometer - self::SOON_KM => 'soon',
            default => 'ok',
        };

        return ['status' => $status, 'date' => $date?->toDateString(), 'odometer' => $odometer];
    }
}
