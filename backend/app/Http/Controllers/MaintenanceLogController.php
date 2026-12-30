<?php

namespace App\Http\Controllers;

use App\Http\Resources\MaintenanceLogResource;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class MaintenanceLogController extends Controller
{
    public function index(Request $request, int $vehicle): AnonymousResourceCollection
    {
        return MaintenanceLogResource::collection(
            $this->vehicle($request, $vehicle)->logs()->orderByDesc('performed_on')->orderByDesc('id')->get()
        );
    }

    public function store(Request $request, int $vehicle): MaintenanceLogResource
    {
        return $this->save($request, $vehicle);
    }

    public function update(Request $request, int $vehicle, int $log): MaintenanceLogResource
    {
        return $this->save($request, $vehicle, $log);
    }

    public function destroy(Request $request, int $vehicle, int $log): Response
    {
        $this->vehicle($request, $vehicle)->logs()->findOrFail($log)->delete();

        return response()->noContent();
    }

    private function save(Request $request, int $vehicleId, ?int $logId = null): MaintenanceLogResource
    {
        $vehicle = $this->vehicle($request, $vehicleId);
        $log = $logId ? $vehicle->logs()->findOrFail($logId) : $vehicle->logs()->make();
        $data = $request->validate([
            // One day of slack: the user's "today" can be ahead of the server's.
            'performed_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:tomorrow'],
            'odometer' => ['required', 'integer', 'min:0', 'max:9999999'],
            'cost_cents' => ['required', 'integer', 'min:0', 'max:100000000'],
            'title' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'is_service' => ['required', 'boolean'],
        ]);

        DB::transaction(function () use ($vehicle, $log, $data) {
            $log->fill($data)->save();

            // The vehicle's mileage follows the highest reading.
            if ($log->odometer > $vehicle->odometer) {
                $vehicle->update(['odometer' => $log->odometer]);
            }
        });

        return new MaintenanceLogResource($log);
    }

    private function vehicle(Request $request, int $id): Vehicle
    {
        return $request->user()->vehicles()->findOrFail($id);
    }
}
