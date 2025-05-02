<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Laboratory;
use App\Models\TestType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Carbon\Carbon;
use App\Models\TimeSlot;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Services\WhatsAppService;

class AppointmentController extends Controller
{
    public function index()
    {
        $appointments = Appointment::with(['testType', 'laboratory', 'payment'])
            ->where('user_id', Auth::id())
            ->orderBy('appointment_date', 'asc')
            ->get();

        Log::info(json_encode($appointments));
        return Inertia::render('Client/Appointments', [
            'appointments' => $appointments
        ]);
    }

    public function getAvailableTimeSlots(Request $request)
    {
        $date = Carbon::parse($request->date);
        $laboratoryId = $request->laboratory_id;
        $dayOfWeek = strtolower($date->format('l'));

        // Get all time slots for the day
        $timeSlots = TimeSlot::where('day', $dayOfWeek)
            ->where('out_work', false)
            ->get();

        // Get existing appointments for the day
        $existingAppointments = Appointment::whereDate('appointment_date', $date)
            ->when($laboratoryId, function($query) use ($laboratoryId) {
                return $query->where('laboratory_id', $laboratoryId);
            })
            ->pluck('appointment_time')
            ->toArray();

        // Return all time slots but mark booked ones
        $allSlots = $timeSlots->map(function ($slot) use ($existingAppointments) {
            $startTime = $slot->start_time->format('H:i:s');
            return [
                'id' => $slot->id,
                'start_time' => $slot->start_time->format('H:i'),
                'end_time' => $slot->end_time->format('H:i'),
                'booked' => in_array($startTime, $existingAppointments)
            ];
        });

        return response()->json($allSlots->values());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'test_type_id' => 'required|exists:test_types,id',
            'laboratory_id' => 'required|exists:laboratories,id',
            'appointment_date' => 'required|date',
            'appointment_time' => 'required|date_format:H:i',
        ]);

        // Check if the selected time slot is available
        $date = Carbon::parse($validated['appointment_date']);
        $dayOfWeek = strtolower($date->format('l'));
        
        $timeSlot = TimeSlot::where('day', $dayOfWeek)
            ->where('start_time', $validated['appointment_time'])
            ->where('out_work', false)
            ->first();

        if (!$timeSlot) {
            return response()->json([
                'message' => 'Selected time slot is not available'
            ], 422);
        }

        // Check if the time slot is already booked
        $existingAppointment = Appointment::whereDate('appointment_date', $date)
            ->where('appointment_time', $validated['appointment_time'])
            ->exists();

        if ($existingAppointment) {
            return response()->json([
                'message' => 'This time slot is already booked'
            ], 422);
        }

        // Generate a random 6-digit PIN code
        $pinCode = mt_rand(100000, 999999);
        
        // Ensure PIN is unique
        while (Appointment::where('pin_code', $pinCode)->exists()) {
            $pinCode = mt_rand(100000, 999999);
        }
        
        $appointment = new Appointment($validated);
        $appointment->user_id = Auth::user()->id;
        $appointment->status = 'pending';
        $appointment->pin_code = $pinCode;
        $appointment->save();

        // Load the test type and laboratory relationship for the notification
        $appointment->load(['testType', 'laboratory']);

        // Send WhatsApp notifications if phone number is available
        if ($request->user()->phone_number) {
            try {
                $whatsappService = new WhatsAppService();
                
                // Send booking confirmation with PIN code
                $whatsappService->sendBookingConfirmation($appointment);
                
                // Send separate PIN code message
                $whatsappService->sendPinCode($appointment);
            } catch (\Exception $e) {
                // Log the error but don't stop the process
                Log::error('WhatsApp notification failed: ' . $e->getMessage());
            }
        }

        // Notify the laboratory about the new appointment
        $laboratory = Laboratory::find($validated['laboratory_id']);
        $laboratoryOwner = $laboratory->user;
        if ($laboratoryOwner) {
            $laboratoryOwner->notify(new \App\Notifications\AppointmentBooked($appointment, Auth::user()->name));
        }

        return response()->json($appointment, 201);
    }

    public function update(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'appointment_date' => 'required|date',
            'appointment_time' => 'required|date_format:H:i',
        ]);

        // Check if the selected time slot is available
        $date = Carbon::parse($validated['appointment_date']);
        $dayOfWeek = strtolower($date->format('l'));
        
        $timeSlot = TimeSlot::where('day', $dayOfWeek)
            ->where('start_time', $validated['appointment_time'])
            ->where('out_work', false)
            ->first();

        if (!$timeSlot) {
            return response()->json([
                'message' => 'Selected time slot is not available'
            ], 422);
        }

        // Check if the time slot is already booked (excluding current appointment)
        $existingAppointment = Appointment::whereDate('appointment_date', $date)
            ->where('appointment_time', $validated['appointment_time'])
            ->where('id', '!=', $appointment->id)
            ->exists();

        if ($existingAppointment) {
            return response()->json([
                'message' => 'This time slot is already booked'
            ], 422);
        }

        $appointment->update($validated);

        return response()->json($appointment);
    }

    public function destroy(Appointment $appointment)
    {
        if ($appointment->user_id !== Auth::id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Load the test type and laboratory relationship for the notification
        $appointment->load(['testType', 'laboratory']);

        $appointment->update(['status' => 'cancelled']);
        
        // Notify the laboratory about the cancellation
        $laboratoryOwner = $appointment->laboratory->user;
        if ($laboratoryOwner) {
            $laboratoryOwner->notify(new \App\Notifications\AppointmentCancelled($appointment, Auth::user()->name));
        }

        return response()->json(['message' => 'Appointment cancelled successfully']);
    }
}
