<?php

namespace App\Http\Controllers\Laboratory;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\PatientResult;
use App\Models\TestParameter;
use App\Models\Laboratory;
use App\Models\Appointment;
use App\Models\TestType;
use App\Models\User;
use App\Notifications\TestResultReady;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use League\Csv\Reader;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Log;

class ResultController extends Controller
{
    public function index()
    {
        return Inertia::render("Laboratory/results/Results");
    }

    /**
     * API endpoint to get test results for the laboratory
     */
    public function getResults()
    {
        // Get the authenticated laboratory
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Laboratory not found'], 404);
        }
        
        // Get all test results processed by this laboratory
        $results = PatientResult::with(['parameters', 'patient', 'testType'])
            ->where('lab_name', $laboratory->name)
            ->orderBy('created_at', 'desc')
            ->get();
            
        // Transform results to match the expected frontend format
        $transformedResults = $results->map(function ($result) {
            return [
                'id' => $result->id,
                'patientName' => $result->patient ? $result->patient->name : 'Unknown Patient',
                'patientId' => $result->patient ? "P" . $result->patient_id : 'Unknown',
                'testName' => $result->test_name,
                'date' => $result->collection_date ? $result->collection_date->format('Y-m-d') : date('Y-m-d'),
                'status' => $result->status,
                'processingStatus' => $result->processing_status,
                'resultData' => $this->formatParameters($result->parameters),
                'referenceRanges' => $this->formatReferenceRanges($result->parameters),
            ];
        });
        
        return response()->json($transformedResults);
    }

    /**
     * Helper to format test parameters for the frontend
     */
    private function formatParameters($parameters)
    {
        if (!$parameters || $parameters->isEmpty()) {
            return null;
        }

        $resultData = [];
        foreach ($parameters as $param) {
            $resultData[$param->name] = $param->value;
        }
        
        return $resultData;
    }

    /**
     * Helper to format reference ranges for the frontend
     */
    private function formatReferenceRanges($parameters)
    {
        if (!$parameters || $parameters->isEmpty()) {
            return null;
        }

        $ranges = [];
        foreach ($parameters as $param) {
            // Reference range often comes in format "10.0 - 20.0"
            $rangeStr = $param->reference_range;
            
            // Try to parse it
            $min = null;
            $max = null;
            
            if (preg_match('/(\d*\.?\d+)\s*[-–]\s*(\d*\.?\d+)/', $rangeStr, $matches)) {
                $min = floatval($matches[1]);
                $max = floatval($matches[2]);
            }
            
            $ranges[$param->name] = [
                'min' => $min,
                'max' => $max,
                'unit' => $param->unit,
            ];
        }
        
        return $ranges;
    }

    /**
     * Show form to upload a new test result
     */
    public function create()
    {
        // Get the authenticated laboratory
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return redirect()->back()->with('error', 'Laboratory not found');
        }
        
        // Get completed appointments that don't have results yet
        $appointments = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->where('status', 'confirmed')
            ->whereDoesntHave('patientResult')
            ->get();
            
        $patients = User::where('role', 'client')->get();
        $testTypes = TestType::all();
        
        return Inertia::render('Laboratory/results/UploadResult', [
            'appointments' => $appointments,
            'patients' => $patients,
            'testTypes' => $testTypes,
        ]);
    }

    /**
     * Store a new test result with manual parameters or from appointment
     */
    public function store(Request $request)
    {
        // Get the authenticated laboratory
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return response()->json(['message' => 'Laboratory not found'], 404);
        }
        
        // Validate the request
        $validator = Validator::make($request->all(), [
            'appointment_id' => 'required|exists:appointments,id',
            'user_id' => 'required|exists:users,id',
            'test_name' => 'required|string',
            'doctor_name' => 'required|string',
            'status' => 'required|in:normal,abnormal',
            'summary' => 'nullable|string',
            'recommendations' => 'nullable|string',
            'notes' => 'nullable|string',
            'parameters' => 'nullable|json',
            'result_file' => 'nullable|file|mimes:csv,txt|max:5120',
        ]);
        
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        
        // Get appointment details
        $appointment = Appointment::with(['user', 'testType'])
            ->findOrFail($request->appointment_id);
        
        // Create the patient result
        $result = new PatientResult();
        $result->test_name = $request->test_name;
        $result->lab_name = $laboratory->name;
        $result->patient_id = $request->user_id;
        $result->collection_date = Carbon::now();
        $result->report_date = Carbon::now();
        $result->status = $request->status;
        $result->doctor_name = $request->doctor_name;
        $result->summary = $request->summary;
        $result->recommendations = $request->recommendations;
        $result->notes = $request->notes;
        $result->appointment_id = $request->appointment_id;
        $result->processing_status = 'in_progress';
        
        // If appointment has test_type, link it
        if ($appointment->testType) {
            $result->test_type_id = $appointment->testType->id;
        }
        
        $result->save();
        
        // Process parameters if provided
        if ($request->has('parameters')) {
            $parameters = json_decode($request->parameters, true);
            
            foreach ($parameters as $param) {
                TestParameter::create([
                    'test_result_id' => $result->id,
                    'name' => $param['name'],
                    'value' => $param['value'],
                    'unit' => $param['unit'],
                    'reference_range' => $param['reference_range'],
                    'status' => $param['status'],
                ]);
            }
        }
        
        // Process CSV file if uploaded instead of manual parameters
        if ($request->hasFile('result_file')) {
            $this->processUploadedCsv($request->file('result_file'), $result->id);
        }
        
        // Update the appointment status
        $appointment->status = 'completed';
        $appointment->save();
        
        // Generate PDF for the test result and store it securely
        $this->generateAndStorePdf($result);
        
        // Send notification to the patient
        $patient = User::find($request->user_id);
        $patient->notify(new TestResultReady($result));
        
        // If patient has WhatsApp enabled, send result notification via WhatsApp
        try {
            if ($patient->phone_number) {
                $whatsAppService = new \App\Services\WhatsAppService();
                $pdfUrl = $result->getSecurePdfUrl(1440); // 24 hours validity
                $whatsAppService->sendTestResult($result, $pdfUrl);
            }
        } catch (\Exception $e) {
            Log::error('Failed to send test result via WhatsApp: ' . $e->getMessage());
        }
        
        //return response()->json([
        //    'success' => true,
        //    'message' => 'Test result successfully created',
        //    'result_id' => $result->id
        //]);
    }
    
    /**
     * Process a CSV file upload for test parameters
     */
    public function processCsv(Request $request)
    {
        // Validate the request
        $validator = Validator::make($request->all(), [
            'result_file' => 'required|file|mimes:csv,txt|max:5120',
            'result_id' => 'required|exists:patient_results,id',
        ]);
        
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }
        
        $resultId = $request->result_id;
        $file = $request->file('result_file');
        
        $processed = $this->processUploadedCsv($file, $resultId);
        
        return response()->json([
            'message' => 'CSV file processed successfully',
            'parameters_count' => $processed
        ]);
    }
    
    /**
     * Process a CSV file and create test parameters
     */
    private function processUploadedCsv($file, $resultId)
    {
        // Store the file temporarily
        $path = $file->storeAs('temp', 'results_' . time() . '.csv');
        $fullPath = Storage::path($path);
        
        // Read CSV
        $csv = Reader::createFromPath($fullPath, 'r');
        $csv->setHeaderOffset(0);
        
        $count = 0;
        foreach ($csv as $record) {
            // Create test parameter for each row
            TestParameter::create([
                'test_result_id' => $resultId,
                'name' => $record['parameter'] ?? $record['name'] ?? '',
                'value' => $record['value'] ?? '',
                'unit' => $record['unit'] ?? '',
                'reference_range' => $record['reference_range'] ?? $record['range'] ?? '',
                'status' => $this->determineStatus($record['status'] ?? 'normal'),
            ]);
            
            $count++;
        }
        
        // Delete the temporary file
        Storage::delete($path);
        
        return $count;
    }
    
    /**
     * Normalize status values from CSV
     */
    private function determineStatus($status)
    {
        $status = strtolower($status);
        
        if (in_array($status, ['normal', 'norm', 'n'])) {
            return 'normal';
        } else if (in_array($status, ['abnormal', 'abn', 'a'])) {
            return 'abnormal';
        } else if (in_array($status, ['critical', 'crit', 'c'])) {
            return 'critical';
        }
        
        return 'normal'; // Default
    }

    /**
     * Update the status of a test result
     */
    public function updateStatus(Request $request, $id)
    {
        try {
            // Validate the request
            // Get the authenticated laboratory
            $laboratory = Laboratory::where('user_id', Auth::id())->first();
            
            if (!$laboratory) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            
            $result = PatientResult::where('id', $id)
                ->where('lab_name', $laboratory->name)
                ->first();
                
            if (!$result) {
                return response()->json(['message' => 'Test result not found'], 404);
            }
            
            // Validate the status transition
            $allowedStatuses = ['pending', 'in_progress', 'completed'];
            $requestedStatus = $request->status;
            
            if (!in_array($requestedStatus, $allowedStatuses)) {
                return response()->json(['message' => 'Invalid status'], 400);
            }
            
            // Validate status transition
            $currentStatus = $result->processing_status;
            
            if ($currentStatus === 'completed' && $requestedStatus !== 'completed') {
                return response()->json(['message' => 'Cannot change status of completed result'], 400);
            }
            
            // Update the status
            $result->processing_status = $requestedStatus;
            
            // For backward compatibility, also update the status field if it exists
            if (Schema::hasColumn('patient_results', 'status')) {
                $result->status = $request->status === 'completed' ? 'abnormal' : 'normal';
            }
            
            $result->save();
            
            // If the status is completed, update the appointment status as well if exists
            if ($request->status === 'completed' && $result->appointment_id) {
                $appointment = Appointment::find($result->appointment_id);
                if ($appointment) {
                    $appointment->status = 'completed';
                    $appointment->save();
                }
            }
            
            return response()->json([
                'message' => 'Test result status updated successfully',
                'result' => $result
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'An error occurred: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Download the PDF file for a test result
     */
    public function downloadPdf($id)
    {
        // Get the authenticated laboratory
        $laboratory = Laboratory::where('user_id', Auth::id())->first();
        
        if (!$laboratory) {
            return redirect()->back()->with('error', 'Unauthorized');
        }
        
        // Find the test result
        $result = PatientResult::where('id', $id)
            ->where('lab_name', $laboratory->name)
            ->first();
            
        if (!$result) {
            return redirect()->back()->with('error', 'Test result not found');
        }
        
        // If PDF doesn't exist yet, generate it
        if (!$result->pdf_path || !Storage::disk('test_results')->exists($result->pdf_path)) {
            $this->generateAndStorePdf($result);
            $result->refresh(); // Refresh the model to get the updated pdf_path
        }
        
        // Check if the PDF exists now
        if (!$result->pdf_path || !Storage::disk('test_results')->exists($result->pdf_path)) {
            return redirect()->back()->with('error', 'PDF file could not be generated');
        }
        
        // Return the PDF file for download
        $path = Storage::disk('test_results')->path($result->pdf_path);
        return response()->download($path, "Test_Result_{$result->id}_{$result->test_name}.pdf");
    }
    
    /**
     * Generate and store a PDF file for the test result
     */
    private function generateAndStorePdf(PatientResult $result)
    {
        // Make sure we load all the needed relationships
        $result->load(['parameters', 'patient']);
        
        // Generate PDF
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.test-result-detailed', [
            'result' => $result,
            'parameters' => $result->parameters,
            'patient' => $result->patient,
        ]);
        
        // Generate a unique filename
        $filename = $result->generatePdfFilename();
        
        // Store PDF in private storage
        Storage::disk('test_results')->put($filename, $pdf->output());
        
        // Update the result record with the PDF path
        $result->pdf_path = $filename;
        $result->save();
        
        return $filename;
    }
}
