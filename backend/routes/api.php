<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MaintenanceLogController;
use App\Http\Controllers\VehicleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('user', fn (Request $request) => $request->user()->only('id', 'name', 'email'));
    Route::delete('user', [AuthController::class, 'destroy'])->middleware('throttle:auth');
    Route::post('logout', [AuthController::class, 'logout']);

    Route::apiResource('vehicles', VehicleController::class)->whereNumber('vehicle');
    Route::apiResource('vehicles.logs', MaintenanceLogController::class)
        ->except('show')->whereNumber(['vehicle', 'log']);
});
