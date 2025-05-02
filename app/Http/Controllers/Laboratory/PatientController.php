<?php

namespace App\Http\Controllers\Laboratory;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Laboratory;
use App\Models\Message;
use App\Models\PatientResult;
use App\Models\User;
use App\Notifications\LabMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class PatientController extends Controller
{
    public function index()
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return Inertia::render("Laboratory/patients/Patients", [
                'patients_data' => []
            ]);
        }
        
        // Get all users with role client who have at least one appointment in this lab
        $patients = User::where('role', 'client')
            ->whereHas('appointments', function($q) use ($lab) {
                $q->where('laboratory_id', $lab->id);
            })
            ->get();

        $result = $patients->map(function($patient) use ($lab) {
            // Last visit: latest completed appointment
            $lastVisit = Appointment::where('user_id', $patient->id)
                ->where('laboratory_id', $lab->id)
                ->where('status', 'completed')
                ->orderByDesc('appointment_date')
                ->first();
                
            return [
                'id' => $patient->id,
                'name' => $patient->name,
                'age' => $patient->age ?? null,
                'gender' => $patient->gender ?? null,
                'email' => $patient->email,
                'phone' => $patient->phone_number ?? null,
                'lastVisit' => $lastVisit ? $lastVisit->appointment_date->toDateString() : null,
                'status' => 'active',
            ];
        });

        return Inertia::render("Laboratory/patients/Patients", [
            'patients_data' => $result
        ]);
    }

    /**
     * API endpoint to get all patients for the authenticated laboratory
     */
    public function getPatientDetails(Request $request, $clientId)
    {
        error_log("getPatientDetails for client: " . $clientId);

        // 1. Get the lab associated with the logged-in user
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }

        // 2. Find the specific client (patient) and ensure they belong to this lab
        $patient = User::where('role', 'client')
            ->where('id', $clientId) // <-- Filter by the provided client ID
            ->whereHas('appointments', function($q) use ($lab) {
                $q->where('laboratory_id', $lab->id); // Ensure the client has appointments in this lab
            })
            ->first();

        if (!$patient) {
            return response()->json(['error' => 'Patient not found or not associated with this lab'], 404);
        }

        // 3. Fetch additional details (same as before)
        $lastVisit = Appointment::where('user_id', $patient->id)
            ->where('laboratory_id', $lab->id)
            ->where('status', 'completed')
            ->orderByDesc('appointment_date')
            ->first();

        $upcoming = Appointment::where('user_id', $patient->id)
            ->where('laboratory_id', $lab->id)
            ->whereIn('status', ['confirmed', 'scheduled'])
            ->whereDate('appointment_date', '>=', now())
            ->orderBy('appointment_date')
            ->first();

        $testCount = PatientResult::where('patient_id', $patient->id)
            ->where('lab_name', $lab->name)
            ->count();

        // 4. Return structured data
        $result = [
            'id' => $patient->id,
            'name' => $patient->name,
            'age' => $patient->age ?? null,
            'gender' => $patient->gender ?? null,
            'email' => $patient->email,
            'phone' => $patient->phone ?? null,
            'address' => $patient->address ?? null,
            'lastVisit' => $lastVisit ? $lastVisit->appointment_date->toDateString() : null,
            'upcomingAppointment' => $upcoming ? $upcoming->appointment_date->toDateString() : null,
            'testCount' => $testCount,
            'status' => $patient->status ?? 'active',
        ];

        return Inertia::render("Laboratory/patients/PatientDetailsPage", [
            'patient_data' => $result
        ]);

        //return response()->json($result);
    }

    /**
     * Get test history for a patient in this laboratory
     */
    public function getPatientTests($id)
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json([]);
        }
        $results = PatientResult::where('patient_id', $id)
            ->where('lab_name', $lab->name)
            ->orderByDesc('report_date')
            ->get();
        $data = $results->map(function($result) {
            return [
                'id' => $result->id,
                'testName' => $result->test_name,
                'date' => $result->report_date ? $result->report_date->toDateString() : null,
                'status' => $result->status ?? 'completed',
                'doctor' => $result->doctor_name ?? '',
                'notes' => $result->notes ?? '',
            ];
        });
        return response()->json($data);
    }

    /**
     * Get appointment history for a patient in this laboratory
     */
    public function getPatientAppointments($id)
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json([]);
        }
        $appointments = Appointment::where('user_id', $id)
            ->where('laboratory_id', $lab->id)
            ->orderByDesc('appointment_date')
            ->get();
        $data = $appointments->map(function($appt) {
            return [
                'id' => $appt->id,
                'date' => $appt->appointment_date ? $appt->appointment_date->toDateString() : null,
                'time' => $appt->appointment_time ?? '',
                'testName' => $appt->testType ? $appt->testType->name : '',
                'status' => $appt->status,
            ];
        });
        return response()->json($data);
    }

    /**
     * Update a patient's details
     */
    public function updatePatient(Request $request, $id)
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        
        // Validate the request
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'age' => 'sometimes|nullable|integer',
            'gender' => 'sometimes|nullable|string|in:Male,Female,Other',
            'email' => 'sometimes|email|max:255',
            'phone' => 'sometimes|nullable|string|max:20',
            'address' => 'sometimes|nullable|string|max:255',
            'status' => 'sometimes|string|in:active,inactive',
        ]);
        
        // Find the patient
        $patient = User::where('id', $id)
            ->where('role', 'client')
            ->first();
        
        if (!$patient) {
            return response()->json(['error' => 'Patient not found'], 404);
        }
        
        // Check if this patient has appointments with this lab
        $hasAppointments = Appointment::where('user_id', $patient->id)
            ->where('laboratory_id', $lab->id)
            ->exists();
        
        if (!$hasAppointments) {
            return response()->json(['error' => 'Patient not associated with this laboratory'], 403);
        }
        
        // Update the patient
        $patient->fill($validated);
        $patient->save();
        
        return response()->json([
            'message' => 'Patient updated successfully',
            'patient' => [
                'id' => $patient->id,
                'name' => $patient->name,
                'age' => $patient->age,
                'gender' => $patient->gender,
                'email' => $patient->email,
                'phone' => $patient->phone,
                'address' => $patient->address,
                'status' => $patient->status ?? 'active',
            ]
        ]);
    }
    
    /**
     * Get detailed patient test results for reports view
     */
    public function getPatientResults($id)
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        
        // Check if patient exists and has appointments with this lab
        $patient = User::where('id', $id)
            ->where('role', 'client')
            ->first();
        
        if (!$patient) {
            return response()->json(['error' => 'Patient not found'], 404);
        }
        
        $hasAppointments = Appointment::where('user_id', $patient->id)
            ->where('laboratory_id', $lab->id)
            ->exists();
        
        if (!$hasAppointments) {
            return response()->json(['error' => 'Patient not associated with this laboratory'], 403);
        }
        
        // Get complete test results with parameters
        $results = PatientResult::with('parameters')
            ->where('patient_id', $id)
            ->where('lab_name', $lab->name)
            ->orderByDesc('report_date')
            ->get();
        
        $data = $results->map(function($result) {
            $parameters = $result->parameters->map(function($param) {
                return [
                    'name' => $param->name,
                    'value' => $param->value,
                    'unit' => $param->unit,
                    'reference_range' => $param->reference_range,
                    'status' => $param->status,
                ];
            });
            
            return [
                'id' => $result->id,
                'testName' => $result->test_name,
                'date' => $result->report_date ? $result->report_date->toDateString() : null,
                'status' => $result->status ?? 'completed',
                'doctor' => $result->doctor_name ?? '',
                'notes' => $result->notes ?? '',
                'summary' => $result->summary,
                'recommendations' => $result->recommendations,
                'parameters' => $parameters,
            ];
        });
        
        return response()->json($data);
    }
    
    /**
     * Send a message to a patient
     */
    public function sendMessage(Request $request, $id)
    {
        $lab = Laboratory::where('user_id', Auth::id())->first();
        if (!$lab) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        
        // Validate the request
        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
            'method' => 'required|string|in:email,whatsapp,platform',
        ]);
        
        // Find the patient
        $patient = User::where('id', $id)
            ->where('role', 'client')
            ->first();
        
        if (!$patient) {
            return response()->json(['error' => 'Patient not found'], 404);
        }
        
        // Check if this patient has appointments with this lab
        $hasAppointments = Appointment::where('user_id', $patient->id)
            ->where('laboratory_id', $lab->id)
            ->exists();
        
        if (!$hasAppointments) {
            return response()->json(['error' => 'Patient not associated with this laboratory'], 403);
        }
        
        $method = $validated['method'];
        $success = false;
        
        if ($method === 'email') {
            // Send email notification
            if ($patient->email) {
                $patient->notify(new LabMessage(
                    $lab->name,
                    $validated['subject'],
                    $validated['message']
                ));
                $success = true;
            } else {
                return response()->json(['error' => 'Patient has no email address'], 422);
            }
        } elseif ($method === 'whatsapp') {
            // Send WhatsApp message using Meta WhatsApp Cloud API
            if ($patient->phone_number) {
                try {
                    // Format the phone number to international format if needed
                    $phoneNumber = $this->formatPhoneNumber($patient->phone_number);
                    
                    // Send WhatsApp message through Meta WhatsApp Cloud API
                    $response = $this->sendWhatsAppMessage(
                        $phoneNumber,
                        "*{$validated['subject']}*\n\n{$validated['message']}\n\nFrom: {$lab->name}"
                    );
                    
                    // Log the message in our database
                    $message = new Message([
                        'sender_id' => Auth::id(),
                        'recipient_id' => $patient->id,
                        'content' => "{$validated['subject']}\n\n{$validated['message']}",
                    ]);
                    $message->save();
                    
                    $success = true;
                } catch (\Exception $e) {
                    Log::error('WhatsApp message failed: ' . $e->getMessage());
                    return response()->json(['error' => 'Failed to send WhatsApp message: ' . $e->getMessage()], 500);
                }
            } else {
                return response()->json(['error' => 'Patient has no phone number'], 422);
            }
        } elseif ($method === 'platform') {
            // Store message in database for platform messaging
            $message = new Message([
                'sender_id' => Auth::id(),
                'recipient_id' => $patient->id,
                'content' => "{$validated['subject']}\n\n{$validated['message']}",
            ]);
            $message->save();
            $success = true;
        }
        
        if ($success) {
            return response()->json(['message' => 'Message sent successfully']);
        } else {
            return response()->json(['error' => 'Failed to send message'], 500);
        }
    }
    
    /**
     * Format phone number to E.164 international format
     * 
     * @param string $phoneNumber
     * @return string
     */
    private function formatPhoneNumber($phoneNumber)
    {
        // Remove all non-numeric characters
        $cleaned = preg_replace('/[^0-9]/', '', $phoneNumber);
        
        // Add country code if it doesn't exist (assuming US/Canada +1 by default)
        if (strlen($cleaned) == 10) {
            return '+1' . $cleaned;
        }
        
        // If already has country code, add + if missing
        if (substr($cleaned, 0, 1) != '+') {
            return '+' . $cleaned;
        }
        
        return $phoneNumber;
    }
    
    /**
     * Send WhatsApp message using Meta WhatsApp Cloud API
     * 
     * @param string $to Recipient phone number in E.164 format
     * @param string $message Message text
     * @return array Response from API
     */
    private function sendWhatsAppMessage($to, $message)
    {
        $metaApiToken = config('services.whatsapp.api_token');
        $metaPhoneNumberId = config('services.whatsapp.phone_number_id');
        
        // Prepare the message structure as per WhatsApp Cloud API requirements
        $payload = [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => $to,
            'type' => 'text',
            'text' => [
                'preview_url' => false,
                'body' => $message
            ]
        ];
        
        // Send message using HTTP client
        $response = Http::withToken($metaApiToken)
            ->post("https://graph.facebook.com/v16.0/{$metaPhoneNumberId}/messages", $payload);
            
        if (!$response->successful()) {
            Log::error('WhatsApp API error: ' . $response->body());
            throw new \Exception('WhatsApp API error: ' . $response->json('error.message', 'Unknown error'));
        }
        
        return $response->json();
    }
}
