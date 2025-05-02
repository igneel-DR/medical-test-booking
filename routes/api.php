<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Client\ResultController;
use App\Http\Controllers\Client\DashboardController;
use App\Http\Controllers\Client\AppointmentController;
use App\Http\Controllers\Api\LaboratoryController;
use App\Http\Controllers\Api\ImageController;
use App\Http\Controllers\Api\TestPackageController;
use App\Http\Controllers\Api\TestTypeController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\PaymentController;
use Illuminate\Http\Request;

// Payments API endpoints - these use session auth but we keep them outside 
// the sanctum middleware to avoid token issues
Route::middleware(['auth'])->group(function () {
    Route::post('/create-payment-intent', [PaymentController::class, 'createPaymentIntent'])
        ->name('payment.create-intent');
    Route::post('/payment-success', [PaymentController::class, 'handlePaymentSuccess'])
        ->name('payment.success-api');
});

// routes/api.php
Route::middleware(['auth:sanctum'])->group(function () {
    // results api
    Route::get('/patient/results/{id}', [ResultController::class, 'getTestDetail'])->name('patient.results.detail');

    // Test types
    Route::get('/test-types', [TestTypeController::class, 'index'])->name('test-types.index');
    Route::get('/client/test-types', [TestTypeController::class, 'clientIndex'])->name('client.test-types.index');
    Route::post('/laboratory/tests', [TestTypeController::class, 'updateLaboratoryTests'])->name('laboratory.tests.update');
    
    // Time slots
    Route::get('/time-slots', [AppointmentController::class, 'getAvailableTimeSlots'])->name('time-slots.index');
    
    // Image uploads
    Route::post('/upload-image', [ImageController::class, 'upload'])->name('upload.image');
    
    // Laboratories
    Route::get('/laboratories', [LaboratoryController::class, 'index'])->name('laboratories.index');
    Route::get('/laboratories/{laboratory}/working-hours', [LaboratoryController::class, 'getWorkingHours'])->name('laboratories.working-hours');
    
    // Test Packages
    Route::get('/test-packages', [TestPackageController::class, 'index'])->name('test-packages.index');
    Route::post('/test-packages', [TestPackageController::class, 'store'])->name('test-packages.store');
    Route::put('/test-packages/{testPackage}', [TestPackageController::class, 'update'])->name('test-packages.update');
    Route::delete('/test-packages/{testPackage}', [TestPackageController::class, 'destroy'])->name('test-packages.destroy');
    
    // Appointments
    Route::resource('appointments', AppointmentController::class);
    
    // Search
    Route::get('/search', [SearchController::class, 'search'])->name('search.api');
    
    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead'])->name('notifications.mark-all-read');
});

// Add this route for WhatsApp verification
Route::post('/verify-whatsapp', function (Request $request) {
    $request->validate([
        'phone_number' => 'required|string'
    ]);
    
    $whatsappService = new \App\Services\WhatsAppService();
    $result = $whatsappService->checkNumberExists($request->phone_number);
    
    return response()->json($result);
});