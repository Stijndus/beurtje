<?php

namespace App\Http\Controllers;

use App\Http\Resources\VehicleResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class VehicleController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return VehicleResource::collection(
            $request->user()->vehicles()->with('lastService')->orderBy('name')->get()
        );
    }

    public function store(Request $request): VehicleResource
    {
        return new VehicleResource($request->user()->vehicles()->create($this->validated($request)));
    }

    public function show(Request $request, int $vehicle): VehicleResource
    {
        return new VehicleResource($request->user()->vehicles()->findOrFail($vehicle));
    }

    public function update(Request $request, int $vehicle): VehicleResource
    {
        $model = $request->user()->vehicles()->findOrFail($vehicle);
        $model->update($this->validated($request));

        return new VehicleResource($model);
    }

    public function destroy(Request $request, int $vehicle): Response
    {
        $request->user()->vehicles()->findOrFail($vehicle)->delete();

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'license_plate' => ['nullable', 'string', 'max:20'],
            'year' => ['nullable', 'integer', 'min:1885', 'max:'.(date('Y') + 1)],
            'odometer' => ['required', 'integer', 'min:0', 'max:9999999'],
            'service_interval_months' => ['nullable', 'integer', 'min:1', 'max:120'],
            'service_interval_km' => ['nullable', 'integer', 'min:1', 'max:200000'],
        ]);
    }
}
