<?php

namespace App\Http\Controllers\Laboratory;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Appointment;
use App\Models\User;
use App\Models\Laboratory;
use App\Models\TestType;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use App\Notifications\AppointmentConfirmed;
use App\Notifications\AppointmentRejected;
use App\Notifications\AppointmentRescheduled;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        // Get the first laboratory for now
        // In the future, this should be based on the authenticated user
        $laboratory = Auth::user()->laboratory;
    
        if (!$laboratory) {
            return redirect()->back()->with('error', 'Laboratory not found');
        }
        
        // Get the appointments for this laboratory with related data
        $query = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id);
            
        // Apply filters if provided
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }
        
        if ($request->filled('date')) {
            $query->whereDate('appointment_date', $request->date);
        }
        
        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('user', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            })->orWhereHas('testType', function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }
        
        // Get appointments with pagination
        $appointments = $query->orderBy('appointment_date', 'asc')
            ->orderBy('appointment_time', 'asc')
            ->paginate(5)
            ->withQueryString();
            
        // Transform appointments data for frontend
        $transformedAppointments = $appointments->through(function ($appointment) {
            return [
                'id' => $appointment->id,
                'patientName' => $appointment->user->name,
                'patientId' => $appointment->user_id,
                'testName' => $appointment->testType->name,
                'date' => $appointment->appointment_date,
                'time' => $appointment->appointment_time,
                'status' => $appointment->status,
                'patientAge' => $appointment->user->profile->age ?? null,
                'patientGender' => $appointment->user->profile->gender ?? null,
                'patientPhone' => $appointment->user->profile->phone_number ?? null,
                'patientEmail' => $appointment->user->email,
                'notes' => $appointment->notes,
            ];
        });
        
        return Inertia::render('Laboratory/appointments/Appointments', [
            'appointments' => $transformedAppointments,
            'pagination' => [
                'current_page' => $appointments->currentPage(),
                'last_page' => $appointments->lastPage(),
                'per_page' => $appointments->perPage(),
                'total' => $appointments->total(),
                'from' => $appointments->firstItem() ?? 0,
                'to' => $appointments->lastItem() ?? 0,
            ],
            'filters' => [
                'status' => $request->status ?? 'all',
                'date' => $request->date ?? '',
                'search' => $request->search ?? '',
            ],
        ]);
    }
    
    public function show($id)
    {
        // Get the first laboratory for now
        $laboratory = Laboratory::first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $appointment = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->where('id', $id)
            ->first();
            
        if (!$appointment) {
            return response()->json(['message' => 'Appointment not found'], 404);
        }
        
        $appointmentData = [
            'id' => $appointment->id,
            'patientName' => $appointment->user->name,
            'patientId' => "P" . str_pad($appointment->user->id, 5, '0', STR_PAD_LEFT),
            'testName' => $appointment->testType->name,
            'date' => $appointment->appointment_date->format('Y-m-d'),
            'time' => Carbon::parse($appointment->appointment_time)->format('h:i A'),
            'status' => $appointment->status,
            'patientAge' => $appointment->user->profile->age ?? null,
            'patientGender' => $appointment->user->profile->gender ?? null,
            'patientPhone' => $appointment->user->profile->phone_number ?? null,
            'patientEmail' => $appointment->user->email,
            'notes' => $appointment->notes,
        ];
        
        return response()->json($appointmentData);
    }
    
    public function confirm($id)
    {
        // Get the first laboratory for now
        $laboratory = Laboratory::first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $appointment = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->where('id', $id)
            ->where('status', 'pending')
            ->first();
            
        if (!$appointment) {
            return response()->json(['message' => 'Appointment not found or not in pending status'], 404);
        }
        
        $appointment->status = 'confirmed';
        $appointment->save();
        
        // Send notification to the user
        $appointment->user->notify(new AppointmentConfirmed($appointment, $laboratory->name));
        
        return response()->json(['message' => 'Appointment confirmed successfully']);
    }
    
    public function reject($id)
    {
        // Get the first laboratory for now
        $laboratory = Laboratory::first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $appointment = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->where('id', $id)
            ->where('status', 'pending')
            ->first();
            
        if (!$appointment) {
            return response()->json(['message' => 'Appointment not found or not in pending status'], 404);
        }
        
        $appointment->status = 'cancelled';
        $appointment->save();
        
        // Send notification to the user
        $appointment->user->notify(new AppointmentRejected($appointment, $laboratory->name));
        
        return response()->json(['message' => 'Appointment rejected successfully']);
    }
    
    public function reschedule(Request $request, $id)
    {
        // Get the laboratory
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        // Validate request
        $validated = $request->validate([
            'appointment_date' => 'required|date|after:today',
            'appointment_time' => 'required|date_format:H:i',
        ]);
        
        // Find the appointment
        $appointment = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->where('id', $id)
            ->first();
            
        if (!$appointment) {
            return response()->json(['message' => 'Appointment not found'], 404);
        }
        
        // Check if the selected time slot is available
        $date = Carbon::parse($validated['appointment_date']);
        $dayOfWeek = strtolower($date->format('l'));
        
        // Check if the time slot is already booked (excluding current appointment)
        $existingAppointment = Appointment::whereDate('appointment_date', $date)
            ->where('appointment_time', $validated['appointment_time'])
            ->where('laboratory_id', $laboratory->id)
            ->where('id', '!=', $appointment->id)
            ->exists();

        if ($existingAppointment) {
            return response()->json([
                'message' => 'This time slot is already booked'
            ], 422);
        }
        
        // Store old values for notification
        $oldDate = $appointment->appointment_date;
        $oldTime = $appointment->appointment_time;
        
        // Update appointment
        $appointment->appointment_date = $validated['appointment_date'];
        $appointment->appointment_time = $validated['appointment_time'];
        $appointment->save();
        
        // Send notification to the user
        $appointment->user->notify(new AppointmentRescheduled($appointment, $laboratory->name, $oldDate, $oldTime));
        
        return response()->json([
            'message' => 'Appointment rescheduled successfully',
            'appointment' => [
                'id' => $appointment->id,
                'patientName' => $appointment->user->name,
                'patientId' => $appointment->user_id,
                'testName' => $appointment->testType->name,
                'date' => $appointment->appointment_date,
                'time' => $appointment->appointment_time,
                'status' => $appointment->status,
            ]
        ]);
    }
    
    public function create()
    {
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        $testTypes = TestType::all();
        $patients = User::where('role', 'client')->get();
        
        return Inertia::render('Laboratory/appointments/CreateAppointment', [
            'testTypes' => $testTypes,
            'patients' => $patients,
            'laboratory' => $laboratory,
        ]);
    }
    
    public function store(Request $request)
    {
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return redirect()->back()->with('error', 'Laboratory not found');
        }
        
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'test_type_id' => 'required|exists:test_types,id',
            'appointment_date' => 'required|date',
            'appointment_time' => 'required|date_format:H:i',
            'notes' => 'nullable|string',
        ]);
        
        $appointment = new Appointment($validated);
        $appointment->laboratory_id = $laboratory->id;
        $appointment->status = 'pending';
        $appointment->save();
        
        return redirect()->route('lab.appointments.index')->with('message', 'Appointment created successfully');
    }
}
