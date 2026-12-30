<?php

namespace App\Http\Resources;

use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Vehicle */
class VehicleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'license_plate' => $this->license_plate,
            'year' => $this->year,
            'odometer' => $this->odometer,
            'service_interval_months' => $this->service_interval_months,
            'service_interval_km' => $this->service_interval_km,
            'next_service' => $this->nextService(),
        ];
    }
}
