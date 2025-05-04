<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\PatientResult;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Str;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\SharedResult;
use Illuminate\Support\Facades\Storage;

class ResultController extends Controller 
{
    public function index()
    {
        $results = PatientResult::where('patient_id', Auth::id())
            ->orderBy('report_date', 'desc')
            ->paginate(4)
            ->through(function ($result) {
                return [
                    'id' => $result->id,
                    'testName' => $result->test_name,
                    'labName' => $result->lab_name,
                    'date' => $result->report_date->format('Y-m-d'),
                    'status' => $result->status,
                    'doctor' => $result->doctor_name,
                    'patientName' => $result->patient->name,
                    'patientId' => "P-" . str_pad($result->patient_id, 5, '0', STR_PAD_LEFT),
                ];
            });

        return Inertia::render('Client/result/Result', [
            'testResults' => $results
        ]);
    }

    public function show(Request $request, int $id)
    {
        $result = PatientResult::with(['parameters', 'patient'])
            ->where('patient_id', Auth::id())
            ->findOrFail($id);

        $testDetail = [
            'id' => $result->id,
            'testName' => $result->test_name,
            'labName' => $result->lab_name,
            'patientName' => $result->patient->name,
            'patientId' => "P-" . str_pad($result->patient_id, 5, '0', STR_PAD_LEFT),
            'collectionDate' => $result->collection_date->format('Y-m-d\TH:i:s'),
            'reportDate' => $result->report_date->format('Y-m-d\TH:i:s'),
            'status' => $result->status,
            'doctorName' => $result->doctor_name,
            'parameters' => $result->parameters ? $result->parameters->map(function ($parameter) {
                return [
                    'id' => $parameter->id,
                    'name' => $parameter->name,
                    'value' => $parameter->value,
                    'unit' => $parameter->unit,
                    'referenceRange' => $parameter->reference_range,
                    'status' => $parameter->status,
                ];
            }) : [],
            'summary' => $result->summary,
            'recommendations' => $result->recommendations,
            'notes' => $result->notes,
        ];


        if ($request->wantsJson()) {
            return response()->json($testDetail);
        }

        return Inertia::render('Client/result/Result', [
            'testDetail' => $testDetail
        ]);
    }

    public function download($id)
    {
        $result = PatientResult::with(['parameters', 'patient'])
            ->where('patient_id', Auth::id())
            ->findOrFail($id);

        $pdf = PDF::loadView('pdf.test-result-detailed', [
            'result' => $result,
            'parameters' => $result->parameters,
            'patient' => $result->patient,
        ]);

        $filename = sprintf(
            'test-result-%s-%s-%s.pdf',
            Str::slug($result->test_name),
            $result->report_date->format('Y-m-d'),
            Str::slug($result->patient->name)
        );

        return response()->streamDownload(
            function () use ($pdf) {
                echo $pdf->output();
            },
            $filename
        );
    }

    public function getTestDetail(int $id){
        $result = PatientResult::with(['parameters', 'patient'])
            ->where('patient_id', Auth::id()) 
            ->findOrFail((int)$id);

        $testDetail = [
            'id' => $result->id,
            'testName' => $result->test_name,
            'labName' => $result->lab_name,
            'patientName' => $result->patient->name,
            'patientId' => $result->patient->id,
            'collectionDate' => $result->collection_date,
            'reportDate' => $result->report_date,
            'status' => $result->status,
            'doctorName' => $result->doctor_name,
            'parameters' => $result->parameters ? $result->parameters->map(function($parameter) {
                return [
                    'id' => $parameter->id,
                    'name' => $parameter->name,
                    'value' => $parameter->value,
                    'unit' => $parameter->unit,
                    'referenceRange' => $parameter->reference_range,
                    'status' => $parameter->status,
                ];
            }) : [],
            'summary' => $result->summary,
            'recommendations' => $result->recommendations,
            'notes' => $result->notes,
        ];

        return response()->json([
            'testDetail' => $testDetail
        ]);
    }

    public function share($id)
    {
        $result = PatientResult::where('patient_id', Auth::id())
            ->findOrFail($id);

        // Check if there's an active shared result for this test
        $existingShare = SharedResult::where('result_id', $result->id)
            ->where('is_active', true)
            ->where('expires_at', '>', now())
            ->first();

        if ($existingShare) {
            // Return the existing share URL and code
            $url = sprintf(
                '/test_%s_%s_%d_%d',
                Str::slug($result->patient->name),
                Str::slug($result->test_name),
                $result->id,
                $existingShare->id
            );

            return response()->json([
                'share_url' => url($url),
                'share_code' => $existingShare->share_code,
                'message' => 'An active share link already exists for this test result.'
            ]);
        }

        // Generate a unique share code
        $shareCode = SharedResult::generateShareCode();
        
        // Create a new shared result record
        $sharedResult = SharedResult::create([
            'result_id' => $result->id,
            'share_code' => $shareCode,
            'expires_at' => now()->addMinutes(5), // Link expires in 5min
            'is_active' => true
        ]);

        // Generate a readable URL
        $url = sprintf(
            '/test_%s_%s_%d_%d',
            Str::slug($result->patient->name),
            Str::slug($result->test_name),
            $result->id,
            $sharedResult->id
        );

        return response()->json([
            'share_url' => url($url),
            'share_code' => $shareCode,
            'message' => 'New share link created successfully.'
        ]);
    }

    public function viewSharedResult(Request $request, $clientName, $testName, $testId, $pdfId)
    {
        // Find the result by ID
        $result = PatientResult::findOrFail($testId);

        // Verify the URL matches the result
        if (Str::slug($result->patient->name) !== $clientName || 
            Str::slug($result->test_name) !== $testName) {
            abort(404);
        }

        // Find the shared result
        $sharedResult = SharedResult::where('result_id', $result->id)
            ->where('is_active', true)
            ->where('expires_at', '>', now())
            ->findOrFail($pdfId);

        return Inertia::render('Shared/Result', [
            'clientName' => $clientName,
            'testName' => $testName,
            'testId' => $testId,
            'pdfId' => $sharedResult->id
        ]);
    }

    public function AccessSharedResult(Request $request, $clientName, $testName, $testId, $pdfId)
    {
        $result = PatientResult::findOrFail($testId);

        $sharedResult = SharedResult::where('result_id', $result->id)
            ->where('is_active', true)
            ->where('expires_at', '>', now())
            ->findOrFail($pdfId);

        $request->validate([
            'verification_code' => 'required|string|size:6'
        ]);

        if ($request->verification_code !== $sharedResult->share_code) {
            return back()->withErrors(['verification_code' => 'Invalid verification code']);
        }

        $filename = sprintf(
            'test-result-%s-%s-%s.pdf',
            Str::slug($result->test_name),
            $result->report_date->format('Y-m-d'),
            Str::slug($result->patient->name),
            $sharedResult->id
        );

        // Generate the PDF URL
        $pdfUrl = route('shared.result.pdf', [
            'clientName' => $clientName,
            'testName' => $testName,
            'testId' => $testId,
            'pdfId' => $pdfId
        ]);

        return Inertia::render('Shared/ViewPDF', [
            'pdfUrl' => $pdfUrl,
            'filename' => $filename
        ]);
    }

    public function downloadSharedPDF($clientName, $testName, $testId, $pdfId)
    {
        // Find the result by ID
        $result = PatientResult::findOrFail($testId);

        // Verify the URL matches the result
        if (Str::slug($result->patient->name) !== $clientName || 
            Str::slug($result->test_name) !== $testName) {
            abort(404);
        }

        // Find the shared result
        $sharedResult = SharedResult::where('result_id', $result->id)
            ->where('is_active', true)
            ->where('expires_at', '>', now())
            ->findOrFail($pdfId);

        $pdf = PDF::loadView('pdf.test-result-detailed', [
            'result' => $result,
            'parameters' => $result->parameters,
            'patient' => $result->patient,
        ]);

        $filename = sprintf(
            'test-result-%s-%s-%s-%s.pdf',
            Str::slug($result->test_name),
            $result->report_date->format('Y-m-d'),
            Str::slug($result->patient->name),
            $sharedResult->id
        );

        return response()->streamDownload(
            function () use ($pdf) {
                echo $pdf->output();
            },
            $filename
        );
    }

    public function exportAll(Request $request)
    {
        Log::info('ExportAll method called');
        Log::info('User ID: ' . Auth::id());
        
        try {
            $results = PatientResult::where('patient_id', Auth::id())
                ->orderBy('report_date', 'desc')
                ->get();

            Log::info('Number of results found: ' . $results->count());

            if ($results->isEmpty()) {
                Log::info('No results found for user');
                return response()->json([
                    'message' => 'No test results found to export'
                ], 404);
            }

            // Create a temporary directory
            $tempDir = sys_get_temp_dir() . '/test-results-' . Auth::id() . '-' . time();
            Log::info('Creating temporary directory: ' . $tempDir);
            
            if (!file_exists($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            // Create a ZIP file
            $zip = new \ZipArchive();
            $zipFileName = 'test-results-' . Auth::id() . '-' . now()->format('Y-m-d-H-i-s') . '.zip';
            $zipPath = $tempDir . '/' . $zipFileName;
            Log::info('Creating ZIP file: ' . $zipPath);

            if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== TRUE) {
                Log::error('Failed to create ZIP file');
                throw new \Exception('Failed to create ZIP file');
            }

            foreach ($results as $result) {
                try {
                    Log::info('Processing result ID: ' . $result->id);
                    $pdf = PDF::loadView('pdf.test-result-detailed', [
                        'result' => $result,
                        'parameters' => $result->parameters,
                        'patient' => $result->patient,
                    ]);

                    $filename = sprintf(
                        'test-result-%s-%s-%s.pdf',
                        Str::slug($result->test_name),
                        $result->report_date->format('Y-m-d'),
                        Str::slug($result->patient->name)
                    );

                    // Save PDF to temporary file
                    $pdfPath = $tempDir . '/' . $filename;
                    Log::info('Saving PDF: ' . $pdfPath);
                    $pdf->save($pdfPath);

                    // Add file to ZIP
                    if (!$zip->addFile($pdfPath, $filename)) {
                        Log::error('Failed to add file to ZIP: ' . $filename);
                        throw new \Exception("Failed to add file to ZIP: {$filename}");
                    }
                } catch (\Exception $e) {
                    Log::error("Error processing result {$result->id}: " . $e->getMessage());
                    continue; // Skip this result and continue with others
                }
            }

            $zip->close();
            Log::info('ZIP file created successfully');

            if (!file_exists($zipPath)) {
                Log::error('ZIP file not found after creation');
                throw new \Exception('ZIP file was not created successfully');
            }

            return response()->download($zipPath, $zipFileName, [
                'Content-Type' => 'application/zip',
                'Content-Disposition' => 'attachment; filename="' . $zipFileName . '"'
            ])->deleteFileAfterSend(true);
        } catch (\Exception $e) {
            Log::error('Export all error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to export test results: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getPatientResults(Request $request)
    {
        $results = PatientResult::where('patient_id', Auth::id())
            ->orderBy('report_date', 'desc')
            ->get();

        return response()->json($results);
    }

    /**
     * Download a test result PDF securely using a signed URL
     */
    public function downloadSecurePdf(Request $request, $resultId)
    {
        // Verify the signature already done by middleware
        $result = PatientResult::findOrFail($resultId);
        
        // Check if the PDF exists
        if (empty($result->pdf_path) || !Storage::disk('test_results')->exists($result->pdf_path)) {
            abort(404, 'PDF file not found');
        }
        
        // Return the file as a download response
        return response()->streamDownload(
            function () use ($result) {
                echo Storage::disk('test_results')->get($result->pdf_path);
            },
            basename($result->pdf_path),
            [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename="' . basename($result->pdf_path) . '"'
            ]
        );
    }
}
