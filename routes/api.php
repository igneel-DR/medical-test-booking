<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Client\ResultController;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Client\DashboardController;
use App\Http\Controllers\Client\AppointmentController;

// routes/api.php

Route::middleware(['auth:sanctum'])->group(function () {
    // results api
    Route::get('/patient/results/{id}', [ResultController::class, 'getTestDetail'])->name('patient.results.detail');

    // Test types
    Route::get('/test-types', [DashboardController::class, 'getTestTypes'])->name('test-types.index');
    
    // Time slots
    Route::get('/time-slots', [AppointmentController::class, 'getAvailableTimeSlots'])->name('time-slots.index');
    
    // Appointments
    Route::get('/appointments', [AppointmentController::class, 'index'])->name('appointments.index');
    Route::post('/appointments', [AppointmentController::class, 'store'])->name('appointments.store');
    Route::put('/appointments/{appointment}', [AppointmentController::class, 'update'])->name('appointments.update');
    Route::delete('/appointments/{appointment}', [AppointmentController::class, 'destroy'])->name('appointments.destroy');
});