<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Laboratory;
use App\Models\TestType;
use App\Models\User;
use App\Models\TestResult;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class SearchController extends Controller
{
    /**
     * Handle the search API request
     */
    public function search(Request $request)
    {
        $query = $request->input('query');
        $role = $request->input('role');
        
        if (empty($query) || strlen($query) < 3) {
            return response()->json([]);
        }
        
        // Get search results based on user role
        switch ($role) {
            case 'client':
                return $this->clientSearch($query);
            case 'lab_owner':
                return $this->labOwnerSearch($query);
            case 'admin':
                return $this->adminSearch($query);
            default:
                return response()->json([]);
        }
    }
    
    /**
     * Handle the search page rendering
     */
    public function showSearchResults(Request $request)
    {
        $query = $request->input('q');
        $role = Auth::user()->role;
        
        // Determine which view to render based on user role
        $view = match ($role) {
            'client' => 'Patient/Search',
            'lab_owner' => 'Laboratory/Search',
            'admin' => 'Admin/Search',
            default => 'Search'
        };
        
        // Get search results based on user role
        $results = match ($role) {
            'client' => $this->clientSearch($query),
            'lab_owner' => $this->labOwnerSearch($query),
            'admin' => $this->adminSearch($query),
            default => []
        };
        
        return inertia($view, [
            'query' => $query,
            'results' => $results
        ]);
    }
    
    /**
     * Search for client/patient user
     */
    private function clientSearch($query)
    {
        $userId = Auth::id();
        $results = [];
        
        // Search appointments
        $appointments = Appointment::where('user_id', $userId)
            ->where(function($q) use ($query) {
                $q->whereHas('testType', function($subQ) use ($query) {
                    $subQ->where('name', 'like', "%{$query}%");
                })
                ->orWhere('notes', 'like', "%{$query}%")
                ->orWhere('status', 'like', "%{$query}%");
            })
            ->with('testType', 'laboratory')
            ->limit(5)
            ->get();
            
        foreach ($appointments as $appointment) {
            $results[] = [
                'id' => $appointment->id,
                'title' => $appointment->testType->name,
                'description' => "Date: {$appointment->appointment_date} • Status: {$appointment->status}",
                'type' => 'appointment',
                'url' => "/patient/appointments/{$appointment->id}"
            ];
        }
        
        // Search test results
        $testResults = TestResult::where('user_id', $userId)
            ->where(function($q) use ($query) {
                $q->whereHas('testType', function($subQ) use ($query) {
                    $subQ->where('name', 'like', "%{$query}%");
                })
                ->orWhere('result_summary', 'like', "%{$query}%");
            })
            ->with('testType')
            ->limit(5)
            ->get();
            
        foreach ($testResults as $result) {
            $results[] = [
                'id' => $result->id,
                'title' => $result->testType->name,
                'description' => "Date: {$result->created_at->format('Y-m-d')}",
                'type' => 'result',
                'url' => "/patient/results/{$result->id}"
            ];
        }
        
        // Search available tests
        $tests = TestType::where('name', 'like', "%{$query}%")
            ->orWhere('description', 'like', "%{$query}%")
            ->limit(5)
            ->get();
            
        foreach ($tests as $test) {
            $results[] = [
                'id' => $test->id,
                'title' => $test->name,
                'description' => substr($test->description, 0, 100) . '...',
                'type' => 'test',
                'url' => "/tests/{$test->id}"
            ];
        }
        
        return $results;
    }
    
    /**
     * Search for laboratory owner
     */
    private function labOwnerSearch($query)
    {
        try {
            $results = [];
            $user = Auth::user();
            
            // Check if laboratory relation exists 
            if (!$user->laboratory) {
                // Check if user has laboratory relationship through the laboratory model
                $laboratory = Laboratory::where('user_id', $user->id)->first();
                
                if ($laboratory) {
                    $labId = $laboratory->id;
                } else {
                    // Fallback if lab not found
                    return [
                        [
                            'id' => 1,
                            'title' => 'No Laboratory Found',
                            'description' => 'Your account is not properly associated with a laboratory.',
                            'type' => 'lab',
                            'url' => "/laboratory/settings"
                        ]
                    ];
                }
            } else {
                $labId = $user->laboratory->id;
            }
            
            // Search patients
            try {
                // First check if a simple search works without relation checks
                $patients = User::where('role', 'client')
                    ->where(function($q) use ($query) {
                        $q->where('name', 'like', "%{$query}%")
                          ->orWhere('email', 'like', "%{$query}%");
                    })
                    ->limit(5)
                    ->get();
                    
                foreach ($patients as $patient) {
                    $results[] = [
                        'id' => $patient->id,
                        'title' => $patient->name,
                        'description' => $patient->email,
                        'type' => 'patient',
                        'url' => "/laboratory/patients/{$patient->id}"
                    ];
                }
            } catch (\Exception $e) {
                // Continue with other searches even if this one fails
                Log::error('Search patients error: ' . $e->getMessage());
            }
            
            // Search appointments directly using the lab ID, this is more reliable
            try {
                $appointments = Appointment::where('laboratory_id', $labId)
                    ->limit(5)
                    ->get();
                    
                foreach ($appointments as $appointment) {
                    // Safely access relations that might not be loaded
                    $userName = $appointment->user->name ?? 'Unknown User';
                    $testName = $appointment->testType->name ?? 'Unknown Test';
                    
                    $results[] = [
                        'id' => $appointment->id,
                        'title' => "{$userName} - {$testName}",
                        'description' => "Date: {$appointment->appointment_date} • Status: {$appointment->status}",
                        'type' => 'appointment',
                        'url' => "/laboratory/appointments/{$appointment->id}"
                    ];
                }
            } catch (\Exception $e) {
                // Continue with other searches even if this one fails
                Log::error('Search appointments error: ' . $e->getMessage());
            }
            
            // Try direct test search as a fallback
            try {
                $tests = TestType::limit(5)->get();
                    
                foreach ($tests as $test) {
                    $results[] = [
                        'id' => $test->id,
                        'title' => $test->name,
                        'description' => substr($test->description ?? '', 0, 100) . '...',
                        'type' => 'test',
                        'url' => "/laboratory/tests/{$test->id}"
                    ];
                }
            } catch (\Exception $e) {
                Log::error('Search tests error: ' . $e->getMessage());
            }
            
            return $results;
        
        } catch (\Exception $e) {
            Log::error('Lab owner search error: ' . $e->getMessage());
            return [
                [
                    'id' => 1,
                    'title' => 'Search Error',
                    'description' => 'An error occurred while searching. Please try again later.',
                    'type' => 'error',
                    'url' => "/laboratory/dashboard"
                ]
            ];
        }
    }
    
    /**
     * Search for admin
     */
    private function adminSearch($query)
    {
        $results = [];
        
        // Search users
        $users = User::where('name', 'like', "%{$query}%")
            ->orWhere('email', 'like', "%{$query}%")
            ->limit(5)
            ->get();
            
        foreach ($users as $user) {
            $results[] = [
                'id' => $user->id,
                'title' => $user->name,
                'description' => "Email: {$user->email} • Role: {$user->role}",
                'type' => 'patient',
                'url' => "/admin/users/{$user->id}"
            ];
        }
        
        // Search laboratories
        $labs = Laboratory::where('name', 'like', "%{$query}%")
            ->orWhere('address', 'like', "%{$query}%")
            ->limit(5)
            ->get();
            
        foreach ($labs as $lab) {
            $results[] = [
                'id' => $lab->id,
                'title' => $lab->name,
                'description' => $lab->address,
                'type' => 'lab',
                'url' => "/admin/labs/{$lab->id}"
            ];
        }
        
        // Search tests
        $tests = TestType::where('name', 'like', "%{$query}%")
            ->orWhere('description', 'like', "%{$query}%")
            ->limit(5)
            ->get();
            
        foreach ($tests as $test) {
            $results[] = [
                'id' => $test->id,
                'title' => $test->name,
                'description' => substr($test->description, 0, 100) . '...',
                'type' => 'test',
                'url' => "/admin/tests/{$test->id}"
            ];
        }
        
        // Search appointments
        $appointments = Appointment::whereHas('user', function($q) use ($query) {
                $q->where('name', 'like', "%{$query}%");
            })
            ->orWhereHas('testType', function($q) use ($query) {
                $q->where('name', 'like', "%{$query}%");
            })
            ->orWhereHas('laboratory', function($q) use ($query) {
                $q->where('name', 'like', "%{$query}%");
            })
            ->with('user', 'testType', 'laboratory')
            ->limit(5)
            ->get();
            
        foreach ($appointments as $appointment) {
            $results[] = [
                'id' => $appointment->id,
                'title' => "{$appointment->user->name} at {$appointment->laboratory->name}",
                'description' => "Test: {$appointment->testType->name} • Date: {$appointment->appointment_date}",
                'type' => 'appointment',
                'url' => "/admin/appointments/{$appointment->id}"
            ];
        }
        
        return $results;
    }
} 