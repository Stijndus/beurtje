<?php

namespace App\Http\Resources;

use App\Models\MaintenanceLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin MaintenanceLog */
class MaintenanceLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'performed_on' => $this->performed_on->toDateString(),
            'odometer' => $this->odometer,
            'cost_cents' => $this->cost_cents,
            'title' => $this->title,
            'notes' => $this->notes,
            'is_service' => $this->is_service,
        ];
    }
}
