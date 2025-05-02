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
            'channel' => 'required|in:email,whatsapp,both',
        ]);
        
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
        if ($validated['channel'] === 'email' || $validated['channel'] === 'both') {
            if ($appointment->user->email) {
                try {
                    // Send notification to the user via email
                    $appointment->user->notify(new \App\Notifications\AppointmentReminder($appointment, $validated['message'], Auth::user()));
                    $channels[] = 'email';
                } catch (\Exception $e) {
                    Log::error('Failed to send email reminder: ' . $e->getMessage());
                    $success = false;
                }
            }
        }
        
        // Send via WhatsApp
        if ($validated['channel'] === 'whatsapp' || $validated['channel'] === 'both') {
            if ($appointment->user->phone_number) {
                try {
                    $whatsappService = new WhatsAppService();
                    $result = $whatsappService->sendAppointmentReminder($appointment, $validated['message']);
                    
                    if ($result['success']) {
                        $channels[] = 'whatsapp';
                    } else {
                        Log::error('Failed to send WhatsApp reminder: ' . $result['message']);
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
    
    public function sendUpcomingNotifications()
    {
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return response()->json([
                'success' => false,
                'message' => 'You are not assigned to any laboratory.'
            ], 403);
        }
        
        // Find upcoming appointments (within the next 24 hours)
        $tomorrow = Carbon::tomorrow();
        $today = Carbon::today();
        
        $upcomingAppointments = Appointment::with('user')
            ->where('laboratory_id', $assistant->laboratory_id)
            ->whereDate('appointment_date', '>=', $today)
            ->whereDate('appointment_date', '<=', $tomorrow)
            ->where('status', '!=', 'cancelled')
            ->get();
            
        $count = 0;
        
        foreach ($upcomingAppointments as $appointment) {
            // Send reminder notification
            $appointment->user->notify(new \App\Notifications\AppointmentReminder(
                $appointment,
                'This is a reminder about your upcoming appointment tomorrow.',
                Auth::user()
            ));
            
            $count++;
        }
        
        return response()->json([
            'success' => true,
            'message' => "Sent notifications to {$count} patients with upcoming appointments."
        ]);
    }
}
