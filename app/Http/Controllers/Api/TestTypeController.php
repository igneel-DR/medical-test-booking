<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TestType;
use App\Models\Laboratory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class TestTypeController extends Controller
{
    /**
     * Get all test types with laboratory-specific prices
     */
    public function index()
    {
        try {
            $user = Auth::user();
            $laboratory = $user->laboratory;

            if (!$laboratory) {
                return response()->json([
                    'message' => 'Laboratory not found for the authenticated user'
                ], 404);
            }

            // Get all test types
            $testTypes = TestType::all();
            
            // Get the laboratory's test types with pivot data
            $labTestTypes = $laboratory->testTypes()->get();
            
            // Create a map of test type IDs to their pivot data
            $pivotMap = [];
            foreach ($labTestTypes as $testType) {
                $pivotMap[$testType->id] = [
                    'price' => $testType->pivot->price,
                    'is_active' => $testType->pivot->is_active ?? true,
                    'enabled' => true
                ];
            }
            
            // Format the response
            $formattedTestTypes = $testTypes->map(function ($testType) use ($pivotMap) {
                $isEnabled = isset($pivotMap[$testType->id]);
                return [
                    'id' => $testType->id,
                    'name' => $testType->name,
                    'description' => $testType->description,
                    'price' => $isEnabled ? $pivotMap[$testType->id]['price'] : $testType->price,
                    'is_active' => $isEnabled ? $pivotMap[$testType->id]['is_active'] : true,
                    'enabled' => $isEnabled,
                    'basePrice' => $testType->price,
                    'systemActive' => $testType->is_active
                ];
            });
            
            return response()->json($formattedTestTypes);
        } catch (\Exception $e) {
            Log::error('Failed to fetch test types: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch test types',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update test type association with laboratory
     */
    public function updateLaboratoryTests(Request $request)
    {
        try {
            $user = Auth::user();
            $laboratory = $user->laboratory;

            if (!$laboratory) {
                return response()->json([
                    'message' => 'Laboratory not found for the authenticated user'
                ], 404);
            }

            Log::info('Received test data: ' . json_encode($request->all()));

            $validatedData = $request->validate([
                'tests' => 'required|array',
                'tests.*.id' => 'required|exists:test_types,id',
                'tests.*.price' => 'required|numeric|min:0',
                'tests.*.enabled' => 'required|boolean',
                'tests.*.is_active' => 'nullable|boolean'
            ]);

            // Get current test types
            $currentTestTypes = $laboratory->testTypes()->pluck('test_types.id')->toArray();
            
            // Process each test
            foreach ($validatedData['tests'] as $test) {
                $testId = $test['id'];
                $price = $test['price'];
                $enabled = $test['enabled'];
                $isActive = isset($test['is_active']) ? (bool)$test['is_active'] : true;
                
                if ($enabled) {
                    // If enabled, sync or update
                    if (in_array($testId, $currentTestTypes)) {
                        // Update existing
                        $laboratory->testTypes()->updateExistingPivot($testId, [
                            'price' => $price,
                            'is_active' => $isActive
                        ]);
                    } else {
                        // Add new
                        $laboratory->testTypes()->attach($testId, [
                            'price' => $price,
                            'is_active' => $isActive
                        ]);
                    }
                } else {
                    // If disabled, detach
                    if (in_array($testId, $currentTestTypes)) {
                        $laboratory->testTypes()->detach($testId);
                    }
                }
            }

            return response()->json([
                'message' => 'Laboratory tests updated successfully'
            ]);
        } catch (ValidationException $e) {
            Log::error('Validation failed: ' . json_encode($e->errors()));
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Failed to update laboratory tests: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to update laboratory tests',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all test types for clients
     */
    public function clientIndex()
    {
        try {
            $testTypes = TestType::where('is_active', true)
                ->select('id', 'name', 'description', 'price')
                ->get();
            
            return response()->json($testTypes);
        } catch (\Exception $e) {
            Log::error('Failed to fetch test types for clients: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch test types',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
