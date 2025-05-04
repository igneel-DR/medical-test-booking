<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\Appointment;

class UserController extends Controller
{
    public function index(Request $request)
    {
        // Get the search term and filter from the request
        $search = $request->input('search');
        $role = $request->input('role', 'all');
        $status = $request->input('status', 'all');
        $perPage = $request->input('perPage', 10);
        
        // Query the users with pagination
        $query = User::query();
        
        // Apply search filter if provided
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone_number', 'like', "%{$search}%");
            });
        }
        
        // Apply role filter if provided and not 'all'
        if ($role && $role !== 'all') {
            $query->where('role', $role);
        }
        
        // Apply status filter if provided and not 'all'
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }
        
        // Get paginated results
        $users = $query->orderBy('created_at', 'desc')->paginate($perPage);
        
        // Get statistics for overview
        $overview = [
            'totalUsers' => User::count(),
            'activeUsers' => User::where('status', 'active')->count(),
            'inactiveUsers' => User::where('status', 'inactive')->count(),
            'patientUsers' => User::where('role', 'client')->count(),
            'labUsers' => User::where('role', 'lab_owner')->count(),
            'adminUsers' => User::where('role', 'admin')->count(),
            'recentlyAddedUsers' => User::where('created_at', '>=', now()->subDays(30))->count()
        ];
        
        // Calculate growth percentages
        $prevMonthUsers = User::where('created_at', '<', now()->subMonths(1))->count();
        $overview['userGrowth'] = $prevMonthUsers > 0 
            ? round(($overview['totalUsers'] - $prevMonthUsers) / $prevMonthUsers * 100, 1) 
            : 100;
        
        // Get top active users
        $overview['mostActiveUsers'] = User::where('last_active_at', '>=', now()->subMonths(1))
            ->orderBy('last_active_at', 'desc')
            ->take(5)
            ->get(['id', 'name', 'email', 'role', 'avatar', 'last_active_at as lastActive'])
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar' => $user->avatar ?: '/placeholder.svg?height=40&width=40&text=' . substr($user->name, 0, 1),
                    'lastActive' => $user->lastActive ? Carbon::parse($user->lastActive)->diffForHumans() : 'Never'
                ];
            });
        
        // Get user activity by month (for charts)
        $usersByMonth = User::select(
                DB::raw('MONTH(created_at) as month'), 
                DB::raw('YEAR(created_at) as year'),
                DB::raw('COUNT(*) as count')
            )
            ->whereYear('created_at', '>=', now()->subYear()->year)
            ->groupBy('year', 'month')
            ->orderBy('year')
            ->orderBy('month')
            ->get();
        
        $activityData = [];
        for ($i = 0; $i < 12; $i++) {
            $date = now()->subMonths($i);
            $month = $date->month;
            $year = $date->year;
            
            $found = $usersByMonth->first(function ($item) use ($month, $year) {
                return $item->month == $month && $item->year == $year;
            });
            
            $activityData[] = [
                'month' => $date->format('M'),
                'count' => $found ? $found->count : 0
            ];
        }
        
        $overview['userActivity'] = array_reverse($activityData);
        
        error_log("roleDistribution: " . json_encode($overview['patientUsers']));
        // Role distribution
        $overview['roleDistribution'] = [
            ['name' => 'Patients', 'value' => $overview['patientUsers']],
            ['name' => 'Laboratories', 'value' => $overview['labUsers']],
            ['name' => 'Admins', 'value' => $overview['adminUsers']]
        ];
        
        return Inertia::render('Admin/Manage-Users/ManageUsers', [
            'users' => $users,
            'filters' => [
                'search' => $search,
                'role' => $role,
                'status' => $status
            ],
            'overview' => $overview
        ]);
    }

    public function store(Request $request)
    {
        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:client,lab_owner,admin',
            'status' => 'required|in:active,inactive',
            'phone' => 'nullable|string|max:20',
        ]);
        
        // Create the user
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => bcrypt($validated['password']),
            'role' => $validated['role'],
            'status' => $validated['status'],
            'phone_number' => $validated['phone'] ?? null,
        ]);
        
        return redirect()->route('users.index')->with('success', 'User created successfully');
    }

    public function show(string $id)
    {
        $user = User::findOrFail($id);
        
        // Get user's appointments if they are a patient
        $appointments = [];
        if ($user->role === 'client') {
            $appointments = Appointment::with(['laboratory', 'testType'])
                ->where('user_id', $id)
                ->orderBy('appointment_date', 'desc')
                ->take(5)
                ->get()
                ->map(function ($appointment) {
                    return [
                        'id' => $appointment->id,
                        'labName' => $appointment->laboratory->name,
                        'testName' => $appointment->testType->name,
                        'date' => $appointment->appointment_date->format('Y-m-d'),
                        'status' => $appointment->status,
                    ];
                });
        }
        
        return Inertia::render('Admin/Manage-Users/UserDetails', [
            'user' => $user,
            'appointments' => $appointments
        ]);
    }

    public function update(Request $request, string $id)
    {
        // Find the user
        $user = User::findOrFail($id);

        // Validate the incoming request
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $id,
            'role' => 'required|in:client,lab_owner,admin',
            'status' => 'required|in:active,inactive',
            'phone_number' => 'nullable|string|max:20',
            'password' => 'nullable|string|min:8',
        ]);
        
        // Update data
        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->role = $validated['role'];
        $user->status = $validated['status'];
        $user->phone_number = $validated['phone'] ?? null;
        
        // Only update password if it's provided
        if (!empty($validated['password'])) {
            $user->password = bcrypt($validated['password']);
        }
        
        $user->save();
        
        return redirect()->back()->with('success', 'User updated successfully');
    }

    public function destroy(Request $request)
    {
        // Check if we're deleting multiple users
        if ($request->has('ids') && is_array($request->ids)) {
            User::whereIn('id', $request->ids)->delete();
            return redirect()->route('users.index')->with('success', count($request->ids) . ' users deleted successfully');
        }
        
        // Single user deletion
        $id = $request->route('user');
        $user = User::findOrFail($id);
        $user->delete();
        
        return redirect()->route('users.index')->with('success', 'User deleted successfully');
    }
    
    public function bulkUpdate(Request $request)
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'required|exists:users,id',
            'status' => 'required|in:active,inactive',
        ]);
        
        User::whereIn('id', $validated['ids'])->update(['status' => $validated['status']]);
        
        return redirect()->back()->with('success', count($validated['ids']) . ' users updated successfully');
    }
    
    public function updateStatus(Request $request, string $id)
    {
        // Find the user
        $user = User::findOrFail($id);

        // Validate the status
        $validated = $request->validate([
            'status' => 'required|in:active,inactive',
        ]);
        
        // Update only the status
        $user->status = $validated['status'];
        $user->save();
    }
}
