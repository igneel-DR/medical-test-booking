<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Laboratory;
use App\Models\Appointment;
use App\Models\Payment;
use App\Models\TestType;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        // Get time range from request or default to 'month'
        $timeRange = $request->input('timeRange', 'month');
        
        // Calculate start date based on time range
        $startDate = $this->getStartDate($timeRange);
        $now = Carbon::now();
        
        // Fetch summary statistics
        $totalUsers = User::count();
        $activeLabs = Laboratory::where('status', 'active')->count();
        $totalRevenue = Payment::where('status', 'completed')
            ->where('created_at', '>=', $startDate)
            ->sum('amount');
        $testsConducted = Appointment::whereIn('status', ['completed', 'results_ready'])
            ->where('created_at', '>=', $startDate)
            ->count();
            
        // Calculate percentage changes
        $previousStartDate = $this->getStartDate($timeRange, true);
        
        $previousPeriodUsers = User::where('created_at', '>=', $previousStartDate)
            ->where('created_at', '<', $startDate)
            ->count();
        $currentPeriodUsers = User::where('created_at', '>=', $startDate)->count();
        $userGrowth = $this->calculatePercentageChange($previousPeriodUsers, $currentPeriodUsers);
        
        $previousPeriodRevenue = Payment::where('status', 'completed')
            ->where('created_at', '>=', $previousStartDate)
            ->where('created_at', '<', $startDate)
            ->sum('amount');
        $revenueGrowth = $this->calculatePercentageChange($previousPeriodRevenue, $totalRevenue);
        
        $previousPeriodTests = Appointment::whereIn('status', ['completed', 'results_ready'])
            ->where('created_at', '>=', $previousStartDate)
            ->where('created_at', '<', $startDate)
            ->count();
        $testsGrowth = $this->calculatePercentageChange($previousPeriodTests, $testsConducted);
        
        $previousPeriodLabs = Laboratory::where('status', 'active')
            ->where('created_at', '>=', $previousStartDate)
            ->where('created_at', '<', $startDate)
            ->count();
        $currentPeriodLabs = Laboratory::where('status', 'active')
            ->where('created_at', '>=', $startDate)
            ->count();
        $labsGrowth = $this->calculatePercentageChange($previousPeriodLabs, $currentPeriodLabs);
        
        // Fetch revenue chart data
        $revenueData = $this->getRevenueChartData($timeRange);
        
        // Fetch user growth chart data
        $userGrowthData = $this->getUserGrowthData($timeRange);
        
        // Fetch tests distribution data
        $testsDistributionData = $this->getTestsDistributionData($timeRange);
        
        // Fetch lab performance data
        $labPerformanceData = $this->getLabPerformanceData($timeRange);
        
        // Fetch recent users
        $recentUsers = User::latest()->take(5)->get();
        
        // Fetch recent transactions
        $recentTransactions = Payment::with(['appointment.user', 'appointment.testType', 'appointment.laboratory'])
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => $payment->id,
                    'amount' => $payment->amount,
                    'status' => $payment->status,
                    'date' => $payment->created_at->format('M d, Y'),
                    'user' => [
                        'name' => $payment->appointment->user->name,
                        'email' => $payment->appointment->user->email,
                        'avatar' => $payment->appointment->user->profile_photo,
                    ],
                    'test' => $payment->appointment->testType->name,
                    'lab' => $payment->appointment->laboratory->name,
                ];
            });

        // Prepare period description for display
        $periodDescription = $this->getPeriodDescription($timeRange);

        return Inertia::render('Admin/Dashboard', [
            'summaryStats' => [
                'totalUsers' => [
                    'value' => $totalUsers,
                    'change' => $userGrowth,
                ],
                'activeLabs' => [
                    'value' => $activeLabs,
                    'change' => $labsGrowth,
                ],
                'totalRevenue' => [
                    'value' => $totalRevenue,
                    'change' => $revenueGrowth,
                ],
                'testsConducted' => [
                    'value' => $testsConducted,
                    'change' => $testsGrowth,
                ],
            ],
            'revenueData' => $revenueData,
            'userGrowthData' => $userGrowthData,
            'testsDistributionData' => $testsDistributionData,
            'labPerformanceData' => $labPerformanceData,
            'recentUsers' => $recentUsers,
            'recentTransactions' => $recentTransactions,
            'timeRange' => $timeRange,
            'periodDescription' => $periodDescription,
        ]);
    }
    
    /**
     * Get a human-readable description of the selected time period
     */
    private function getPeriodDescription($timeRange)
    {
        $startDate = $this->getStartDate($timeRange);
        $endDate = Carbon::now();
        
        switch ($timeRange) {
            case 'week':
                return 'Data from ' . $startDate->format('M d') . ' to ' . $endDate->format('M d, Y');
            case 'month':
                return 'Data for ' . $startDate->format('F Y');
            case 'quarter':
                $quarter = ceil($startDate->month / 3);
                return 'Q' . $quarter . ' ' . $startDate->year . ' data';
            case 'year':
                return 'Data for ' . $startDate->year;
            default:
                return 'Current period data';
        }
    }
    
    /**
     * Calculate start date based on time range
     */
    private function getStartDate($timeRange, $previous = false)
    {
        $now = Carbon::now();
        
        switch ($timeRange) {
            case 'week':
                $startDate = $now->copy()->startOfWeek();
                if ($previous) {
                    $startDate->subWeek();
                }
                break;
            case 'month':
                $startDate = $now->copy()->startOfMonth();
                if ($previous) {
                    $startDate->subMonth();
                }
                break;
            case 'quarter':
                $startDate = $now->copy()->startOfQuarter();
                if ($previous) {
                    $startDate->subQuarter();
                }
                break;
            case 'year':
                $startDate = $now->copy()->startOfYear();
                if ($previous) {
                    $startDate->subYear();
                }
                break;
            default:
                $startDate = $now->copy()->startOfMonth();
                if ($previous) {
                    $startDate->subMonth();
                }
        }
        
        return $startDate;
    }
    
    /**
     * Calculate percentage change between two values
     */
    private function calculatePercentageChange($previous, $current)
    {
        if ($previous == 0) {
            return $current > 0 ? 100 : 0;
        }
        
        return round((($current - $previous) / $previous) * 100, 1);
    }
    
    /**
     * Get revenue chart data
     */
    private function getRevenueChartData($timeRange)
    {
        switch ($timeRange) {
            case 'week':
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date, SUM(amount) as revenue');
                $format = 'D';
                break;
            case 'month':
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date, SUM(amount) as revenue');
                $format = 'd';
                break;
            case 'quarter':
                $groupBy = 'week';
                $select = DB::raw('WEEK(created_at) as week, SUM(amount) as revenue');
                $format = 'W';
                break;
            case 'year':
                $groupBy = 'month';
                $select = DB::raw('MONTH(created_at) as month, SUM(amount) as revenue');
                $format = 'M';
                break;
            default:
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date, SUM(amount) as revenue');
                $format = 'd';
        }
        
        $startDate = $this->getStartDate($timeRange);
        
        $data = Payment::where('status', 'completed')
            ->where('created_at', '>=', $startDate)
            ->select($select)
            ->groupBy($groupBy)
            ->get();
            
        // Format the data for the chart
        $formattedData = [];
        
        if ($timeRange === 'year') {
            foreach ($data as $item) {
                $month = Carbon::createFromDate(null, $item->month, 1)->format($format);
                $formattedData[] = [
                    'month' => $month,
                    'revenue' => $item->revenue,
                ];
            }
        } elseif ($timeRange === 'quarter') {
            foreach ($data as $item) {
                $formattedData[] = [
                    'month' => 'Week ' . $item->week,
                    'revenue' => $item->revenue,
                ];
            }
        } else {
            foreach ($data as $item) {
                $date = Carbon::parse($item->date)->format($format);
                $formattedData[] = [
                    'month' => $date,
                    'revenue' => $item->revenue,
                ];
            }
        }
        
        return $formattedData;
    }
    
    /**
     * Get user growth data
     */
    private function getUserGrowthData($timeRange)
    {
        switch ($timeRange) {
            case 'week':
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date');
                $format = 'D';
                break;
            case 'month':
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date');
                $format = 'd';
                break;
            case 'quarter':
                $groupBy = 'week';
                $select = DB::raw('WEEK(created_at) as week');
                $format = 'W';
                break;
            case 'year':
                $groupBy = 'month';
                $select = DB::raw('MONTH(created_at) as month');
                $format = 'M';
                break;
            default:
                $groupBy = 'date';
                $select = DB::raw('DATE(created_at) as date');
                $format = 'd';
        }
        
        $startDate = $this->getStartDate($timeRange);
        
        // Get patients (clients)
        $patients = User::where('role', 'client')
            ->where('created_at', '>=', $startDate)
            ->select($select, DB::raw('COUNT(*) as count'))
            ->groupBy($groupBy)
            ->get();
            
        // Get lab owners
        $labOwners = User::where('role', 'lab_owner')
            ->where('created_at', '>=', $startDate)
            ->select($select, DB::raw('COUNT(*) as count'))
            ->groupBy($groupBy)
            ->get();
            
        // Get labs
        $labs = Laboratory::where('created_at', '>=', $startDate)
            ->select($select, DB::raw('COUNT(*) as count'))
            ->groupBy($groupBy)
            ->get();
            
        // Format the data for the chart
        $formattedData = [];
        
        if ($timeRange === 'year') {
            for ($i = 1; $i <= 12; $i++) {
                $month = Carbon::createFromDate(null, $i, 1)->format($format);
                
                $patientCount = $patients->where('month', $i)->first();
                $labOwnerCount = $labOwners->where('month', $i)->first();
                $labCount = $labs->where('month', $i)->first();
                
                $formattedData[] = [
                    'month' => $month,
                    'patients' => $patientCount ? $patientCount->count : 0,
                    'doctors' => $labOwnerCount ? $labOwnerCount->count : 0,
                    'labs' => $labCount ? $labCount->count : 0,
                ];
            }
        } elseif ($timeRange === 'quarter') {
            // Get the current week number
            $currentWeek = Carbon::now()->week;
            $startWeek = $startDate->week;
            
            for ($week = $startWeek; $week <= $currentWeek; $week++) {
                $patientCount = $patients->where('week', $week)->first();
                $labOwnerCount = $labOwners->where('week', $week)->first();
                $labCount = $labs->where('week', $week)->first();
                
                $formattedData[] = [
                    'month' => 'Week ' . $week,
                    'patients' => $patientCount ? $patientCount->count : 0,
                    'doctors' => $labOwnerCount ? $labOwnerCount->count : 0, 
                    'labs' => $labCount ? $labCount->count : 0,
                ];
            }
        } else {
            // For week and month
            $endDate = Carbon::now();
            $current = $startDate->copy();
            
            while ($current <= $endDate) {
                $dateStr = $current->format('Y-m-d');
                $label = $current->format($format);
                
                $patientCount = $patients->where('date', $dateStr)->first();
                $labOwnerCount = $labOwners->where('date', $dateStr)->first();
                $labCount = $labs->where('date', $dateStr)->first();
                
                $formattedData[] = [
                    'month' => $label,
                    'patients' => $patientCount ? $patientCount->count : 0,
                    'doctors' => $labOwnerCount ? $labOwnerCount->count : 0,
                    'labs' => $labCount ? $labCount->count : 0,
                ];
                
                $current->addDay();
            }
        }
        
        return $formattedData;
    }
    
    /**
     * Get tests distribution data
     */
    private function getTestsDistributionData($timeRange)
    {
        $startDate = $this->getStartDate($timeRange);
        
        $testTypesWithCount = Appointment::join('test_types', 'appointments.test_type_id', '=', 'test_types.id')
            ->whereIn('appointments.status', ['completed', 'results_ready'])
            ->where('appointments.created_at', '>=', $startDate)
            ->select('test_types.name', DB::raw('COUNT(*) as count'))
            ->groupBy('test_types.name')
            ->get();
            
        $totalCount = $testTypesWithCount->sum('count');
        
        // Prepare data for the chart
        $result = $testTypesWithCount->map(function ($item) use ($totalCount) {
            // Define colors for each test type
            $colors = [
                'Blood Test' => '#3b82f6',
                'Urine Test' => '#10b981',
                'X-Ray' => '#8b5cf6',
                'MRI' => '#f59e0b',
                'CT Scan' => '#ef4444',
                'Ultrasound' => '#06b6d4',
                'ECG' => '#ec4899',
            ];
            
            // Default color for other test types
            $color = isset($colors[$item->name]) ? $colors[$item->name] : '#6b7280';
            
            return [
                'name' => $item->name,
                'value' => $totalCount > 0 ? round(($item->count / $totalCount) * 100) : 0,
                'color' => $color
            ];
        })->toArray();
        
        // If we have too many test types, group the smaller ones as "Other Tests"
        if (count($result) > 5) {
            usort($result, function ($a, $b) {
                return $b['value'] - $a['value'];
            });
            
            $mainTests = array_slice($result, 0, 4);
            $otherTests = array_slice($result, 4);
            
            $otherTestsValue = array_reduce($otherTests, function ($carry, $item) {
                return $carry + $item['value'];
            }, 0);
            
            $mainTests[] = [
                'name' => 'Other Tests',
                'value' => $otherTestsValue,
                'color' => '#6b7280'
            ];
            
            $result = $mainTests;
        }
        
        return $result;
    }
    
    /**
     * Get lab performance data
     */
    private function getLabPerformanceData($timeRange)
    {
        $startDate = $this->getStartDate($timeRange);
        
        // Get top labs by number of tests conducted
        $topLabs = Laboratory::join('appointments', 'laboratories.id', '=', 'appointments.laboratory_id')
            ->whereIn('appointments.status', ['completed', 'results_ready'])
            ->where('appointments.created_at', '>=', $startDate)
            ->select(
                'laboratories.name',
                DB::raw('COUNT(appointments.id) as tests'),
                DB::raw('SUM(payments.amount) as revenue')
            )
            ->leftJoin('payments', 'appointments.id', '=', 'payments.appointment_id')
            ->where('payments.status', 'completed')
            ->groupBy('laboratories.id', 'laboratories.name')
            ->orderBy('tests', 'desc')
            ->take(5)
            ->get();
            
        return $topLabs->map(function ($lab) {
            return [
                'name' => $lab->name,
                'tests' => $lab->tests,
                'revenue' => $lab->revenue ?? 0,
            ];
        })->toArray();
    }
}
