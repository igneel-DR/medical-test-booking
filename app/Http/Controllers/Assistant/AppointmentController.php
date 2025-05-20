<?php

namespace App\Http\Controllers\Assistant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Appointment;
use App\Models\Payment;
use App\Models\Laboratory;
use App\Models\Assistant;
use Carbon\Carbon;
use App\Models\TestType;
use App\Services\WhatsAppService;
use Illuminate\Support\Facades\Log;

class AppointmentController extends Controller
{
    public function index()
    {
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return redirect()->route('login')
                ->with('error', 'You are not assigned to any laboratory. Please contact administrator.');
        }
        
        $laboratory = $assistant->laboratory;
        
        $appointments = Appointment::with(['user', 'testType', 'payment'])
            ->where('laboratory_id', $laboratory->id)
            ->orderBy('appointment_date', 'desc')
            ->orderBy('appointment_time', 'desc')
            ->paginate(10);
            
        return Inertia::render('Assistant/Appointments', [
            'appointments' => $appointments,
            'laboratory' => $laboratory,
        ]);
    }
    
    public function verifyPinCode(Request $request)
    {
        // Validate the request
        $validated = $request->validate([
            'pin_code' => 'required|string|min:6|max:6',
        ]);
        
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return response()->json([
                'success' => false,
                'message' => 'You are not assigned to any laboratory.'
            ], 403);
        }
        
        // Find the appointment by pin code
        $appointment = Appointment::with(['user', 'testType', 'payment', 'laboratory'])
            ->where('pin_code', $validated['pin_code'])
            ->where('laboratory_id', $assistant->laboratory_id)
            ->first();
            
        if (!$appointment) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid PIN code or appointment not found for your laboratory.'
            ], 404);
        }
        
        // Return appointment details with payment information
        return response()->json([
            'success' => true,
            'appointment' => $appointment,
        ]);
    }
    
    public function show(Request $request, $id)
    {
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return redirect()->route('login')
                ->with('error', 'You are not assigned to any laboratory. Please contact administrator.');
        }
        
        $appointment = Appointment::with(['user', 'testType', 'payment', 'laboratory'])
            ->where('id', $id)
            ->where('laboratory_id', $assistant->laboratory_id)
            ->firstOrFail();
        
        // Check if testType was loaded, if not, try to load it explicitly
        if (!$appointment->relationLoaded('testType') || !$appointment->testType) {
            $testType = TestType::find($appointment->test_type_id);
            if ($testType) {
                $appointment->setRelation('testType', $testType);
            }
        }
            
        return Inertia::render('Assistant/AppointmentDetails', [
            'appointment' => $appointment,
        ]);
    }
    
    public function sendNotification(Request $request)
    {
        // Validate the request
        $validated = $request->validate([
            'appointment_id' => 'required|exists:appointments,id',
            'message' => 'required|string',
            'channel' => 'string|in:email,whatsapp,both',
        ]);
        
        // Default to WhatsApp if channel isn't specified
        $channel = $validated['channel'] ?? 'whatsapp';
        
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return response()->json([
                'success' => false,
                'message' => 'You are not assigned to any laboratory.'
            ], 403);
        }
        
        $appointment = Appointment::with('user')
            ->where('id', $validated['appointment_id'])
            ->where('laboratory_id', $assistant->laboratory_id)
            ->firstOrFail();
            
        $success = true;
        $channels = [];
        
        // Send via email
        if ($channel === 'email' || $channel === 'both') {
            if ($appointment->user->email) {
                try {
                    // Make sure we're passing the correct User model type - use findOrFail to get a User model
                    $assistantUser = \App\Models\User::findOrFail(Auth::id());
                    // Send notification to the user via email
                    $appointment->user->notify(new \App\Notifications\AppointmentReminder($appointment, $validated['message'], $assistantUser));
                    $channels[] = 'email';
                } catch (\Exception $e) {
                    Log::error('Failed to send email reminder: ' . $e->getMessage());
                    $success = false;
                }
            }
        }
        
        // Send via WhatsApp
        if ($channel === 'whatsapp' || $channel === 'both') {
            if ($appointment->user->phone_number) {
                try {
                    $whatsappService = new WhatsAppService();
                    // Ensure we capture the result of the method call
                    $result = $whatsappService->sendAppointmentReminder($appointment, $validated['message']);
                    
                    // Check if result is an array with a success key
                    if (is_array($result) && isset($result['success']) && $result['success']) {
                        $channels[] = 'whatsapp';
                    } else {
                        $errorMessage = is_array($result) && isset($result['message']) ? $result['message'] : 'Unknown error';
                        Log::error('Failed to send WhatsApp reminder: ' . $errorMessage);
                        $success = false;
                    }
                } catch (\Exception $e) {
                    Log::error('Failed to send WhatsApp reminder: ' . $e->getMessage());
                    $success = false;
                }
            }
        }
        
        return response()->json([
            'success' => $success,
            'message' => $success 
                ? 'Notification sent successfully via ' . implode(' and ', $channels)
                : 'Failed to send notification to some channels',
            'channels' => $channels
        ]);
    }
    
    public function sendUpcomingNotifications(Request $request)
    {
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return response()->json([
                'success' => false,
                'message' => 'You are not assigned to any laboratory.'
            ], 403);
        }
        
        // Get the day for which to send reminders (today or tomorrow)
        $reminderDay = $request->input('day', 'tomorrow');
        
        // Find upcoming appointments
        $startDate = ($reminderDay === 'today') ? Carbon::today() : Carbon::tomorrow();
        $endDate = ($reminderDay === 'today') ? Carbon::today() : Carbon::tomorrow();
        
        $upcomingAppointments = Appointment::with(['user', 'laboratory', 'testType'])
            ->where('laboratory_id', $assistant->laboratory_id)
            ->whereDate('appointment_date', '>=', $startDate)
            ->whereDate('appointment_date', '<=', $endDate)
            ->where('status', '!=', 'cancelled')
            ->get();
        
        if ($upcomingAppointments->isEmpty()) {
            return response()->json([
                'success' => true,
                'message' => "No upcoming appointments found for {$reminderDay}."
            ]);
        }
        
        $whatsappService = new WhatsAppService();
        $countSuccess = 0;
        $countFailed = 0;
        $errors = [];
        
        foreach ($upcomingAppointments as $appointment) {
            // Skip if user has no phone number
            if (!$appointment->user || !$appointment->user->phone_number) {
                $countFailed++;
                $errors[] = "User ID {$appointment->user_id}: No phone number";
                continue;
            }
            
            try {
                // Send WhatsApp reminder
                $result = $whatsappService->sendAppointmentReminder($appointment);
                
                if (is_array($result) && isset($result['success']) && $result['success']) {
                    $countSuccess++;
                    
                    // Also log this notification
                    $appointment->update([
                        'reminder_sent_at' => now(),
                    ]);
                } else {
                    $errorMessage = is_array($result) && isset($result['message']) ? $result['message'] : 'Unknown error';
                    $errors[] = "User ID {$appointment->user_id}: {$errorMessage}";
                    $countFailed++;
                }
            } catch (\Exception $e) {
                Log::error('Failed to send WhatsApp reminder: ' . $e->getMessage());
                $errors[] = "User ID {$appointment->user_id}: {$e->getMessage()}";
                $countFailed++;
            }
        }
        
        return response()->json([
            'success' => $countSuccess > 0,
            'message' => "Sent reminders to {$countSuccess} patients with upcoming appointments. Failed: {$countFailed}.",
            'total' => $upcomingAppointments->count(),
            'success_count' => $countSuccess,
            'failed_count' => $countFailed,
            'errors' => $errors
        ]);
    }
}
