<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

use App\Http\Controllers\Admin;
use App\Http\Controllers\Client;
use App\Http\Controllers\Laboratory;
use App\Http\Controllers\Visitor;
use App\Http\Controllers\WelcomeController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\Laboratory\PatientController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\PaymentController;

Route::get('/', [WelcomeController::class, 'index'])->name('home');

// Contact laboratory assistant
Route::post('/contact-assistant', [Visitor\ContactController::class, 'contactAssistant'])->name('contact.assistant');

// Laboratory routes for visitors
Route::get('/labs', [Visitor\LaboratoryController::class, 'index'])->name('labs.index');
Route::get('/labs/{id}', [Visitor\LaboratoryController::class, 'show'])->name('labs.show');

// Share routes
Route::get('/test_{clientName}_{testName}_{testId}_{pdfId}', [Client\ResultController::class, 'viewSharedResult'])->name('shared.result.view');
Route::post('/test_{clientName}_{testName}_{testId}_{pdfId}', [Client\ResultController::class, 'AccessSharedResult'])->name('shared.result.access');
Route::get('/test_{clientName}_{testName}_{testId}_{pdfId}/pdf', [Client\ResultController::class, 'downloadSharedPDF'])->name('shared.result.pdf');

// Add the new format with .pdf at the end
Route::get('/results/result_{resultId}.pdf', [Client\ResultController::class, 'downloadSecurePdf'])
    ->name('results.download.secure')
    ->middleware('signed');

Route::middleware(['auth', 'verified'])->group(function () {

    // Chat routes - specific routes before wildcard routes
    Route::get('/chat', [ChatController::class, 'index'])->name('chat.index');
    Route::get('/chat/unread-count', [ChatController::class, 'getUnreadCount'])->name('chat.unread-count');
    Route::get('/chat/conversations', [ChatController::class, 'getConversations'])->name('chat.conversations');
    Route::post('/chat/send', [ChatController::class, 'sendMessage'])->name('chat.send');
    Route::post('/chat/mark-as-read', [ChatController::class, 'markAsRead'])->name('chat.mark-as-read');
    
    // Debug route for testing Pusher/Echo (only in local environment)
    if (app()->environment('local')) {
        Route::get('/chat/debug', [ChatController::class, 'debug'])->name('chat.debug');
    }
    
    // This wildcard route must come last
    Route::get('/chat/{recipient}', [ChatController::class, 'show'])->name('chat.show');

    // Client
    Route::middleware('role:client')->group(function () {
        Route::get('/patient/dashboard', [Client\DashboardController::class, 'index'])->name('client.dashboard');
        Route::get('/patient/appointments', [Client\AppointmentController::class, 'index'])->name('client.appointments');
        Route::get('/patient/results', [Client\ResultController::class, 'index'])->name('client.results.index');
        Route::get('/patient/history', [Client\ResultController::class, 'index'])->name('client.history');
        Route::get('/patient/settings', [Client\ResultController::class, 'index'])->name('client.settings');
        Route::get('/patient/notifications', [NotificationController::class, 'showAll'])->name('client.notifications');
        Route::get('/patient/search', [SearchController::class, 'showSearchResults'])->name('client.search');

        Route::get('/patient/results/{id}', [Client\ResultController::class, 'show'])->name('patient.results.show');
        Route::get('/patient/results/{id}/download', [Client\ResultController::class, 'download'])->name('patient.results.download');
        Route::get('/patient/results/export/all', [Client\ResultController::class, 'exportAll'])->name('patient.results.export-all');

        // Share routes
        Route::post('/patient/results/{id}/share', [Client\ResultController::class, 'share'])->middleware('auth'); 
        
        // Payment routes
        Route::get('/payment/success', [PaymentController::class, 'success'])->name('payment.success');
        Route::get('/payment/cancel', [PaymentController::class, 'cancel'])->name('payment.cancel');
        Route::get('/payments/invoice/{payment}', [PaymentController::class, 'downloadInvoice'])
            ->name('payments.invoice')
            ->middleware('auth');
    });

    // Lab Owner
    Route::middleware('role:lab_owner')->group(function () {
        Route::get('/laboratory/dashboard', [Laboratory\DashboardController::class, 'index'])->name('lab.dashboard');
        
        // Appointments routes
        Route::resource("laboratory/appointments", Laboratory\AppointmentController::class, ['as' => 'lab']);
        Route::patch('/laboratory/appointments/{id}/confirm', [Laboratory\AppointmentController::class, 'confirm'])->name('lab.appointments.confirm');
        Route::patch('/laboratory/appointments/{id}/reject', [Laboratory\AppointmentController::class, 'reject'])->name('lab.appointments.reject');
        Route::patch('/laboratory/appointments/{id}/reschedule', [Laboratory\AppointmentController::class, 'reschedule'])->name('lab.appointments.reschedule');
        
        // Results routes
        Route::get('/laboratory/results', [Laboratory\ResultController::class, 'index'])->name('lab.results');
        Route::get('/laboratory/results/api', [Laboratory\ResultController::class, 'getResults'])->name('lab.results.api');
        Route::get('/laboratory/results/create', [Laboratory\ResultController::class, 'create'])->name('lab.results.create');
        Route::post('/laboratory/results', [Laboratory\ResultController::class, 'store'])->name('lab.results.store');
        Route::post('/laboratory/results/process-csv', [Laboratory\ResultController::class, 'processCsv'])->name('lab.results.processCsv');
        Route::patch('/laboratory/results/{id}/update-status', [Laboratory\ResultController::class, 'updateStatus'])->name('lab.results.update-status');
        Route::get('/laboratory/results/{id}/download-pdf', [Laboratory\ResultController::class, 'downloadPdf'])->name('lab.results.download-pdf');
        
        Route::get('/laboratory/patients', [Laboratory\PatientController::class, 'index'])->name('lab.patients');
        Route::get('/laboratory/patients/{id}/tests', [Laboratory\PatientController::class, 'getPatientTests']);
        Route::get('/laboratory/patients/{id}/appointments', [Laboratory\PatientController::class, 'getPatientAppointments']);
        Route::get('/laboratory/patients/{id}/results', [Laboratory\PatientController::class, 'getPatientResults']);
        Route::patch('/laboratory/patients/{id}', [Laboratory\PatientController::class, 'updatePatient']);
        Route::post('/laboratory/patients/{id}/message', [Laboratory\PatientController::class, 'sendMessage']);
        Route::get('/laboratory/settings', [Laboratory\SettingController::class, 'index'])->name('lab.settings');
        Route::post('/laboratory/settings', [Laboratory\SettingController::class, 'update'])->name('lab.settings.update');
        Route::get('/laboratory/notifications', [NotificationController::class, 'showAll'])->name('lab.notifications');
        Route::get('/laboratory/search', [SearchController::class, 'showSearchResults'])->name('lab.search');
        Route::get('/laboratory/patients/{id}', [PatientController::class,'getPatientDetails'])->name('lab.patient.details');
    });

    // Medical Assistant
    Route::middleware('role:assistant')->group(function () {
        Route::get('/assistant/dashboard', [App\Http\Controllers\Assistant\DashboardController::class, 'index'])->name('assistant.dashboard');
        Route::get('/assistant/appointments', [App\Http\Controllers\Assistant\AppointmentController::class, 'index'])->name('assistant.appointments');
        Route::get('/assistant/appointments/{id}', [App\Http\Controllers\Assistant\AppointmentController::class, 'show'])->name('assistant.appointments.show');
        
        // PIN code verification
        Route::post('/assistant/verify-pin', [App\Http\Controllers\Assistant\AppointmentController::class, 'verifyPinCode'])->name('assistant.verify-pin');
        Route::get('/assistant/verify-pin', function() {
            return Inertia::render('Assistant/VerifyPin');
        })->name('assistant.verify-pin-page');
        
        // Notification routes
        Route::post('/assistant/send-notification', [App\Http\Controllers\Assistant\AppointmentController::class, 'sendNotification'])->name('assistant.send-notification');
        Route::post('/assistant/send-upcoming-notifications', [App\Http\Controllers\Assistant\AppointmentController::class, 'sendUpcomingNotifications'])->name('assistant.send-upcoming-notifications');
        
        // Notifications view
        Route::get('/assistant/notifications', [App\Http\Controllers\NotificationController::class, 'showAll'])->name('assistant.notifications');
    });

    // Admin
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/dashboard', [App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('admin.dashboard');
        Route::get('/admin', [App\Http\Controllers\Admin\DashboardController::class, 'index']);

        // Admin namespace routes
        Route::prefix('admin')->name('admin.')->group(function () {
            Route::get('/users', [Admin\UserController::class, 'index'])->name('users.index');
            Route::post('/users', [Admin\UserController::class, 'store'])->name('users.store');
            Route::get('/users/{user}', [Admin\UserController::class, 'show'])->name('users.show');
            Route::put('/users/{user}', [Admin\UserController::class, 'update'])->name('users.update');
            Route::delete('/users/{user}', [Admin\UserController::class, 'destroy'])->name('users.destroy');
            Route::put('/users/bulk-update', [Admin\UserController::class, 'bulkUpdate'])->name('users.bulk-update');
            Route::patch('/users/{user}/update-status', [Admin\UserController::class, 'updateStatus'])->name('users.update-status');
            
            // Tests Management
            Route::get('/tests', [Admin\TestController::class, 'index'])->name('tests.index');
            Route::post('/tests', [Admin\TestController::class, 'store'])->name('tests.store');
            Route::get('/tests/{test}', [Admin\TestController::class, 'show'])->name('tests.show');
            Route::put('/tests/{test}', [Admin\TestController::class, 'update'])->name('tests.update');
            Route::delete('/tests/{test}', [Admin\TestController::class, 'destroy'])->name('tests.destroy');
            Route::put('/tests/bulk-update', [Admin\TestController::class, 'bulkUpdate'])->name('tests.bulk-update');
            Route::patch('/tests/{test}/update-status', [Admin\TestController::class, 'updateStatus'])->name('tests.update-status');
            
            // Route::get('/admin/users', [Admin\UserController::class, 'index'])->name(name: 'admin.users');;
            // Route::get('/admin/labs', [Admin\LabController::class, 'index']);
            Route::get('/payments', [App\Http\Controllers\Admin\PaymentController::class, 'index'])->name('payments');
            Route::resource("/labs", Admin\LabController::class);
            Route::get('/labs/{lab}/appointments', [Admin\LabController::class, 'getAppointments'])->name('labs.appointments');
            Route::get('/notifications', [NotificationController::class, 'showAll'])->name('notifications');
            Route::get('/search', [SearchController::class, 'showSearchResults'])->name('search');

            // Payment Management - ensure these are properly prefixed and named
            Route::get('/payments/{payment}', [App\Http\Controllers\Admin\PaymentController::class, 'show'])->name('payments.show');
            Route::patch('/payments/{payment}/status', [App\Http\Controllers\Admin\PaymentController::class, 'updateStatus'])->name('payments.update-status');

            // Settings Routes
            Route::get('/settings', [App\Http\Controllers\Admin\SettingsController::class, 'index'])->name('settings');
            Route::post('/settings/system', [App\Http\Controllers\Admin\SettingsController::class, 'updateSystemSettings'])->name('settings.system');
            Route::post('/settings/security', [App\Http\Controllers\Admin\SettingsController::class, 'updateSecuritySettings'])->name('settings.security');
            Route::post('/settings/notifications', [App\Http\Controllers\Admin\SettingsController::class, 'updateNotificationSettings'])->name('settings.notifications');
            Route::post('/settings/admin/add', [App\Http\Controllers\Admin\SettingsController::class, 'addAdmin'])->name('settings.admin.add');
            Route::delete('/settings/admin/{user}', [App\Http\Controllers\Admin\SettingsController::class, 'removeAdmin'])->name('settings.admin.remove');
            Route::post('/settings/export', [App\Http\Controllers\Admin\SettingsController::class, 'exportData'])->name('settings.export');
            Route::post('/settings/maintenance', [App\Http\Controllers\Admin\SettingsController::class, 'toggleMaintenanceMode'])->name('settings.maintenance');
        });
    });

    // Profile routes
    Route::get('/settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/settings/profile', [ProfileController::class, 'update'])->name('profile.update');

});

// Policy routes
Route::get('/privacy-policy', function () {
    return view('policy.privacy');
})->name('privacy.policy');

Route::get('/terms-of-service', function () {
    return view('policy.terms');
})->name('terms.service');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
