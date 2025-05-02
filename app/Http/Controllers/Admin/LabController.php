<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Laboratory;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\Appointment;
use Illuminate\Support\Facades\Auth;

class LabController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get the search term and filter from the request
        $search = $request->input('search');
        $status = $request->input('status', 'all');
        $perPage = $request->input('perPage', 10);
        
        // Query the laboratories with pagination
        $query = Laboratory::query()->with('owner');
        
        // Apply search filter if provided
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('address', 'like', "%{$search}%");
            });
        }
        
        // Apply status filter if provided and not 'all'
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }
        
        // Get paginated results
        $laboratories = $query->orderBy('created_at', 'desc')->paginate($perPage);
        
        // Get statistics for overview
        $overview = [
            'totalLabs' => Laboratory::count(),
            'activeLabs' => Laboratory::where('status', 'active')->count(),
            'pendingLabs' => Laboratory::where('status', 'pending')->count(),
            'inactiveLabs' => Laboratory::where('status', 'inactive')->count(),
            'totalTests' => Laboratory::sum('totalTests'),
            'recentlyAddedLabs' => Laboratory::where('created_at', '>=', now()->subDays(30))->count()
        ];
        
        if ($overview['totalLabs'] > 0) {
            $overview['averageTestsPerLab'] = round($overview['totalTests'] / $overview['totalLabs'], 1);
            
            // Calculate growth percentages
            $prevMonthLabs = Laboratory::where('created_at', '<', now()->subMonths(1))->count();
            $overview['labsGrowth'] = $prevMonthLabs > 0 
                ? round(($overview['totalLabs'] - $prevMonthLabs) / $prevMonthLabs * 100, 1) 
                : 100;
                
            $prevMonthTests = DB::table('laboratories')
                ->where('created_at', '<', now()->subMonths(1))
                ->sum('totalTests');
            $overview['testsGrowth'] = $prevMonthTests > 0 
                ? round(($overview['totalTests'] - $prevMonthTests) / $prevMonthTests * 100, 1) 
                : 100;
                
            // Get top performing labs
            $overview['topPerformingLabs'] = Laboratory::orderBy('totalTests', 'desc')
                ->take(3)
                ->get(['id', 'name', 'totalTests', 'rating'])
                ->map(function ($lab) {
                    return [
                        'id' => $lab->id,
                        'name' => $lab->name,
                        'testsCompleted' => $lab->totalTests,
                        'rating' => $lab->rating
                    ];
                });
        } else {
            $overview['averageTestsPerLab'] = 0;
            $overview['labsGrowth'] = 0;
            $overview['testsGrowth'] = 0;
            $overview['topPerformingLabs'] = [];
        }
        
        return Inertia::render('Admin/Manage-Labs/ManageLabs', [
            'laboratories' => $laboratories,
            'filters' => [
                'search' => $search,
                'status' => $status
            ],
            'overview' => $overview
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        // Not needed with Inertia modal approach
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'testsAvailable' => 'required|integer|min:0',
            'totalTests' => 'required|integer|min:0',
            'appointmentsToday' => 'required|integer|min:0',
            'staffCount' => 'required|integer|min:0',
            'rating' => 'required|numeric|min:0|max:5',
            'lastUpdated' => 'required|date',
            'image' => 'nullable|string',
            'testCategories' => 'required',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'contactPerson' => 'nullable|string',
            'operatingHours' => 'nullable|string',
            'description' => 'nullable|string',
        ]);
        
        // Format testCategories as a string if it's an array
        if (is_array($validated['testCategories'])) {
            $validated['testCategories'] = implode(',', $validated['testCategories']);
        }
        
        // Set the user_id for the laboratory
        $validated['user_id'] = Auth::id() ?? 1; // Default to ID 1 if no authenticated user
        
        // Create the laboratory
        $laboratory = Laboratory::create($validated);
        
        return redirect()->route('labs.index')->with('success', 'Laboratory created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $laboratory = Laboratory::with('owner')->findOrFail($id);
        
        return Inertia::render('Admin/Manage-Labs/LabDetails', [
            'laboratory' => $laboratory
        ]);
    }

    /**
     * Get appointments for a specific laboratory.
     */
    public function getAppointments(string $id, Request $request)
    {
        $laboratory = Laboratory::findOrFail($id);
        
        // Get the query parameters
        $status = $request->input('status', 'all');
        $dateRange = $request->input('dateRange', 'all');
        $perPage = $request->input('perPage', 10);
        $search = $request->input('search', '');
        $page = $request->input('page', 1);
        
        // Query the appointments with pagination
        $query = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $id);
        
        // Apply status filter if provided and not 'all'
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }
        
        // Apply date range filter
        if ($dateRange && $dateRange !== 'all') {
            if ($dateRange === 'today') {
                $query->whereDate('appointment_date', now());
            } elseif ($dateRange === 'week') {
                $query->whereBetween('appointment_date', [now()->startOfWeek(), now()->endOfWeek()]);
            } elseif ($dateRange === 'month') {
                $query->whereMonth('appointment_date', now()->month);
            }
        }
        
        // Apply search filter if provided
        if ($search) {
            $query->where(function($q) use ($search) {
                $q->whereHas('user', function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                })->orWhereHas('testType', function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%");
                });
            });
        }
        
        // Get paginated results
        $appointments = $query->orderBy('appointment_date', 'desc')
                              ->orderBy('appointment_time', 'desc')
                              ->paginate($perPage);
        
        // Transform appointments data for frontend
        $transformedAppointments = $appointments->through(function ($appointment) {
            return [
                'id' => $appointment->id,
                'patientName' => $appointment->user->name,
                'patientId' => $appointment->user_id,
                'patientEmail' => $appointment->user->email,
                'testName' => $appointment->testType->name,
                'testId' => $appointment->test_type_id,
                'date' => $appointment->appointment_date->format('Y-m-d'),
                'time' => $appointment->appointment_time,
                'formattedTime' => date('h:i A', strtotime($appointment->appointment_time)),
                'status' => $appointment->status,
                'statusLabel' => ucfirst($appointment->status),
                'notes' => $appointment->notes,
                'createdAt' => $appointment->created_at->format('Y-m-d H:i:s'),
            ];
        });
        
        // Prepare stats for the appointments
        $stats = [
            'total' => Appointment::where('laboratory_id', $id)->count(),
            'pending' => Appointment::where('laboratory_id', $id)->where('status', 'pending')->count(),
            'confirmed' => Appointment::where('laboratory_id', $id)->where('status', 'confirmed')->count(),
            'completed' => Appointment::where('laboratory_id', $id)->where('status', 'completed')->count(),
            'cancelled' => Appointment::where('laboratory_id', $id)->where('status', 'cancelled')->count(),
            'today' => Appointment::where('laboratory_id', $id)->whereDate('appointment_date', now())->count(),
        ];
        
        return response()->json([
            'appointments' => [
                'data' => $transformedAppointments->all(),
                'current_page' => $appointments->currentPage(),
                'last_page' => $appointments->lastPage(),
                'from' => $appointments->firstItem() ?? 0,
                'to' => $appointments->lastItem() ?? 0,
                'total' => $appointments->total(),
            ],
            'pagination' => [
                'current_page' => $appointments->currentPage(),
                'last_page' => $appointments->lastPage(),
                'per_page' => $appointments->perPage(),
                'total' => $appointments->total(),
                'from' => $appointments->firstItem() ?? 0,
                'to' => $appointments->lastItem() ?? 0,
            ],
            'filters' => [
                'status' => $status,
                'dateRange' => $dateRange,
                'search' => $search,
                'page' => $page,
                'perPage' => $perPage
            ],
            'stats' => $stats
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        // Not needed with Inertia modal approach
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        // Find the laboratory
        $laboratory = Laboratory::findOrFail($id);

        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'testsAvailable' => 'required|integer|min:0',
            'totalTests' => 'required|integer|min:0',
            'appointmentsToday' => 'required|integer|min:0',
            'staffCount' => 'required|integer|min:0',
            'rating' => 'required|numeric|min:0|max:5',
            'lastUpdated' => 'required|date',
            'image' => 'nullable|string',
            'testCategories' => 'required',
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'contactPerson' => 'nullable|string',
            'operatingHours' => 'nullable|string',
            'description' => 'nullable|string',
        ]);
        
        // Format testCategories as a string if it's an array
        if (is_array($validated['testCategories'])) {
            $validated['testCategories'] = implode(',', $validated['testCategories']);
        }
        
        // Update the laboratory
        $laboratory->update($validated);
        
        return redirect()->back()->with('success', 'Laboratory updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // Find and delete the laboratory
        $laboratory = Laboratory::findOrFail($id);
        $laboratory->delete();
        
        return redirect()->route('labs.index')->with('success', 'Laboratory deleted successfully');
    }
}
