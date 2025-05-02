<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TestPackage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class TestPackageController extends Controller
{
    /**
     * Get all test packages for the authenticated laboratory
     */
    public function index()
    {
        try {
            $labId = Auth::user()->laboratory->id;
            $testPackages = TestPackage::where('laboratory_id', $labId)->get();
            
            return response()->json($testPackages);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch test packages',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update test package details
     */
    public function update(Request $request, TestPackage $testPackage)
    {
        try {
            // Check if the test package belongs to the authenticated laboratory
            if ($testPackage->laboratory_id !== Auth::user()->laboratory->id) {
                return response()->json([
                    'message' => 'Unauthorized access to test package'
                ], 403);
            }

            // Validate only the fields that are present in the request
            $rules = [];
            if ($request->has('name')) {
                $rules['name'] = 'required|string|max:255';
            }
            if ($request->has('description')) {
                $rules['description'] = 'nullable|string';
            }
            if ($request->has('price')) {
                $rules['price'] = 'required|numeric|min:0';
            }
            if ($request->has('is_popular')) {
                $rules['is_popular'] = 'boolean';
            }
            if ($request->has('is_active')) {
                $rules['is_active'] = 'boolean';
            }

            $validatedData = $request->validate($rules);

            // Update only the fields that were validated
            $testPackage->update($validatedData);

            return response()->json($testPackage->fresh());
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update test package',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Create a new test package
     */
    public function store(Request $request)
    {
        try {
            // Get the authenticated laboratory
            $laboratory = Auth::user()->laboratory;
            if (!$laboratory) {
                return response()->json([
                    'message' => 'Laboratory not found for the authenticated user'
                ], 404);
            }

            $validatedData = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'is_popular' => 'boolean',
                'is_active' => 'boolean'
            ]);

            $testPackage = TestPackage::create(array_merge(
                $validatedData,
                [
                    'laboratory_id' => $laboratory->id,
                    'is_active' => $validatedData['is_active'] ?? true,
                    'is_popular' => $validatedData['is_popular'] ?? false
                ]
            ));

            return response()->json($testPackage, 201);
        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create test package',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a test package
     */
    public function destroy(TestPackage $testPackage)
    {
        try {
            // Check if the test package belongs to the authenticated laboratory
            if ($testPackage->laboratory_id !== Auth::user()->laboratory->id) {
                return response()->json([
                    'message' => 'Unauthorized access to test package'
                ], 403);
            }

            $testPackage->delete();
            return response()->json(null, 204);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to delete test package',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
