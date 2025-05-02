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

class AppointmentController extends Controller
{
    public function index()
    {
        $appointments = Appointment::with(['testType', 'laboratory'])
            ->where('user_id', Auth::id())
            ->where('status', '!=', 'cancelled')
            ->orderBy('appointment_date', 'asc')
            ->get();

        return response()->json($appointments);
    }

    public function getAvailableTimeSlots(Request $request)
    {
        $date = Carbon::parse($request->date);
        $dayOfWeek = strtolower($date->format('l'));

        // Get all time slots for the day
        $timeSlots = TimeSlot::where('day', $dayOfWeek)
            ->where('out_work', false)
            ->get();

        // Get existing appointments for the day
        $existingAppointments = Appointment::whereDate('appointment_date', $date)
            ->pluck('appointment_time')
            ->toArray();

        // Filter out booked time slots
        $availableSlots = $timeSlots->filter(function ($slot) use ($existingAppointments) {
            return !in_array($slot->start_time->format('H:i:s'), $existingAppointments);
        })->map(function ($slot) {
            return [
                'id' => $slot->id,
                'start_time' => $slot->start_time->format('H:i'),
                'end_time' => $slot->end_time->format('H:i'),
            ];
        });

        return response()->json($availableSlots->values());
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

        $appointment = new Appointment($validated);
        $appointment->user_id = Auth::user()->id;
        $appointment->status = 'pending';
        $appointment->save();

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

        $appointment->update(['status' => 'cancelled']);

        return response()->json(['message' => 'Appointment cancelled successfully']);
    }
}
