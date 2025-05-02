<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\Admin;
use App\Http\Controllers\Client;
use App\Http\Controllers\Laboratory;
use App\Http\Controllers\Doctor;
use App\Http\Controllers\Visitor;

Route::get('/', function () {
    return Inertia::render('welcome', ["bg"=>asset('storage/bg.png')]);
})->name('home');

// Share routes
Route::get('/test_{clientName}_{testName}_{testId}_{pdfId}', [Client\ResultController::class, 'viewSharedResult'])->name('shared.result.view');
Route::post('/test_{clientName}_{testName}_{testId}_{pdfId}', [Client\ResultController::class, 'AccessSharedResult'])->name('shared.result.access');
Route::get('/test_{clientName}_{testName}_{testId}_{pdfId}/pdf', [Client\ResultController::class, 'downloadSharedPDF'])->name('shared.result.pdf');

Route::middleware(['auth', 'verified'])->group(function () {

    // Client
    Route::middleware('role:client')->group(function () {
        Route::get('/patient/dashboard', [Client\DashboardController::class, 'index'])->name('client.dashboard');
        Route::get('/patient/appointments', [Client\AppointmentController::class, 'index'])->name('client.appointments');
        Route::get('/patient/results', [Client\ResultController::class, 'index'])->name('client.results.index');
        Route::get('/patient/history', [Client\ResultController::class, 'index'])->name('client.history');
        Route::get('/patient/settings', [Client\ResultController::class, 'index'])->name('client.settings');

        Route::get('/patient/results/{id}', [Client\ResultController::class, 'show'])->name('patient.results.show');
        Route::get('/patient/results/{id}/download', [Client\ResultController::class, 'download'])->name('patient.results.download');
        Route::get('/patient/results/export/all', [Client\ResultController::class, 'exportAll'])->name('patient.results.export-all');

        // Share routes
        Route::post('/patient/results/{id}/share', [Client\ResultController::class, 'share'])->middleware('auth'); 
    });

    // Lab Owner
    Route::middleware('role:lab_owner')->group(function () {
        Route::get('/laboratory/dashboard', [Laboratory\DashboardController::class, 'index'])->name('lab.dashboard');
        Route::get('/laboratory/appointments', [Laboratory\AppointmentController::class, 'index'])->name('lab.appointments');
        Route::get('/laboratory/results', [Laboratory\ResultController::class, 'index'])->name('lab.results');
        Route::get('/laboratory/patients', [Laboratory\PatientController::class, 'index'])->name('lab.patients');
        Route::get('/laboratory/settings', [Laboratory\SettingController::class, 'index'])->name('lab.settings');
    });
    // Admin
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/dashboard', [Admin\DashboardController::class, 'index'])->name('admin.dashboard');
        Route::get('/admin/users', [Admin\UserController::class, 'index'])->name(name: 'admin.users');;
        // Route::get('/admin/labs', [Admin\LabController::class, 'index']);
        Route::get('/admin/payments', [Admin\PaymentController::class, 'index']);
        Route::resource("/admin/labs", Admin\LabController::class);
    });

});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
