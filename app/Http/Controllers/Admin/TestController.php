<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TestType;
use App\Models\TestCategory;
use App\Models\Appointment;
use App\Models\Laboratory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TestController extends Controller
{
    public function index(Request $request)
    {
        // Get the search term and filter from the request
        $search = $request->input('search');
        $status = $request->input('status', 'all');
        $perPage = $request->input('perPage', 10);
        
        // Query the tests with pagination
        $query = TestType::query();
        
        // Apply search filter if provided
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }
        
        // Apply status filter if provided and not 'all'
        if ($status && $status !== 'all') {
            $isActive = $status === 'active';
            $query->where('is_active', $isActive);
        }
        
        // Get paginated results
        $tests = $query->orderBy('name')->paginate($perPage);
        
        // Transform the data to match the frontend expectations
        // This creates a new collection and keeps the pagination metadata
        $tests->getCollection()->transform(function ($test) {
            return [
                'id' => $test->id,
                'name' => $test->name,
                'description' => $test->description,
                'price' => $test->price,
                'is_active' => $test->is_active,
                'created_at' => $test->created_at,
                'updated_at' => $test->updated_at,
            ];
        });
        
        // Get test categories for filtering
        $categories = [];
        
        return Inertia::render('Admin/Manage-Tests/ManageTests', [
            'tests' => $tests,
            'filters' => [
                'search' => $search,
                'status' => $status
            ],
            'categories' => $categories
        ]);
    }

    public function show($id)
    {
        $test = TestType::findOrFail($id);
        
        // Get test statistics
        $appointmentsCount = Appointment::where('test_type_id', $id)->count();
        
        // Get labs that offer this test
        $activeLabsCount = Laboratory::whereHas('testTypes', function($query) use ($id) {
            $query->where('test_type_id', $id);
        })->where('status', 'active')->count();
        
        // Get recent appointments for this test
        $recentAppointments = Appointment::with(['user', 'laboratory'])
            ->where('test_type_id', $id)
            ->orderBy('appointment_date', 'desc')
            ->take(5)
            ->get()
            ->map(function ($appointment) {
                return [
                    'id' => $appointment->id,
                    'patientName' => $appointment->user->name,
                    'labName' => $appointment->laboratory->name,
                    'date' => $appointment->appointment_date->format('M d, Y'),
                    'status' => $appointment->status,
                ];
            });
        
        // Transform the test data to match frontend expectations
        $transformedTest = [
            'id' => $test->id,
            'name' => $test->name,
            'description' => $test->description,
            'price' => $test->price,
            'is_active' => $test->is_active,
            'created_at' => $test->created_at,
            'updated_at' => $test->updated_at,
        ];
        
        return Inertia::render('Admin/Manage-Tests/TestDetails', [
            'test' => $transformedTest,
            'categories' => [],
            'usageStats' => [
                'appointmentsCount' => $appointmentsCount,
                'activeLabsCount' => $activeLabsCount,
                'recentAppointments' => $recentAppointments,
            ]
        ]);
    }

    public function store(Request $request)
    {
        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'is_active' => 'required|boolean',
        ]);
        
        // Create the test
        $test = TestType::create($validated);
        
        return redirect()->route('admin.tests.index')->with('success', 'Test created successfully');
    }

    public function update(Request $request, $id)
    {
        // Find the test
        $test = TestType::findOrFail($id);

        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'is_active' => 'required|boolean',
        ]);
        
        // Update the test
        $test->update($validated);
        
        return redirect()->back()->with('success', 'Test updated successfully');
    }

    public function updateStatus(Request $request, $id)
    {
        // Find the test
        $test = TestType::findOrFail($id);

        // Validate the status - convert 'active'/'inactive' to boolean
        $validated = $request->validate([
            'status' => 'required|in:active,inactive',
        ]);
        
        // Update only the status
        $test->is_active = ($validated['status'] === 'active');
        $test->save();
        
        return response()->json([
            'success' => true,
            'message' => 'Test status updated successfully',
            'test' => [
                'id' => $test->id,
                'name' => $test->name,
                'is_active' => $test->is_active
            ]
        ]);
    }

    public function destroy(Request $request, $id = null)
    {
        // Check if we're deleting multiple tests
        if ($request->has('ids') && is_array($request->ids)) {
            TestType::whereIn('id', $request->ids)->delete();
            return redirect()->route('admin.tests.index')->with('success', count($request->ids) . ' tests deleted successfully');
        }
        
        // Single test deletion
        if ($id) {
            $test = TestType::findOrFail($id);
            $test->delete();
            
            return redirect()->route('admin.tests.index')->with('success', 'Test deleted successfully');
        }
        
        return redirect()->back()->with('error', 'No test specified for deletion');
    }
    
    public function bulkUpdate(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:test_types,id',
            'status' => 'required|in:active,inactive',
        ]);
        
        $isActive = ($validated['status'] === 'active');
        TestType::whereIn('id', $validated['ids'])->update(['is_active' => $isActive]);
        
        return redirect()->back()->with('success', count($validated['ids']) . ' tests updated successfully');
    }
} 