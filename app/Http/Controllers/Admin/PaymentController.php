<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Appointment;
use App\Models\User;
use App\Models\Laboratory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    /**
     * Display a listing of payments with filtering options
     */
    public function index(Request $request)
    {
        // Get filter parameters
        $search = $request->input('search', '');
        $status = $request->input('status', 'all');
        $dateRange = $request->input('dateRange', 'all');
        $perPage = $request->input('perPage', 10);

        // Base query
        $query = Payment::with([
            'appointment.user', 
            'appointment.laboratory', 
            'appointment.testType'
        ]);

        // Apply search filter
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('payment_id', 'like', "%{$search}%")
                  ->orWhereHas('appointment.user', function ($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                  })
                  ->orWhereHas('appointment.laboratory', function ($labQuery) use ($search) {
                      $labQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        // Apply status filter
        if ($status !== 'all') {
            $query->where('status', $status);
        }

        // Apply date range filter
        if ($dateRange !== 'all') {
            $now = Carbon::now();
            
            switch ($dateRange) {
                case 'today':
                    $query->whereDate('created_at', $now->toDateString());
                    break;
                case 'week':
                    $query->whereBetween('created_at', [
                        $now->startOfWeek()->toDateString(),
                        $now->endOfWeek()->toDateString(),
                    ]);
                    break;
                case 'month':
                    $query->whereMonth('created_at', $now->month)
                          ->whereYear('created_at', $now->year);
                    break;
                case 'year':
                    $query->whereYear('created_at', $now->year);
                    break;
            }
        }

        // Get paginated results
        $payments = $query->orderBy('created_at', 'desc')->paginate($perPage);

        // Get stats and chart data
        $stats = $this->getPaymentStats();
        $chartData = [
            'revenue' => $this->getRevenueChartData(),
            'paymentMethods' => $this->getPaymentMethodsData(),
            'statusDistribution' => $this->getStatusDistributionData(),
        ];

        return Inertia::render('Admin/Payments/Index', [
            'payments' => $payments,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'dateRange' => $dateRange,
                'perPage' => $perPage,
            ],
            'chartData' => $chartData,
        ]);
    }

    /**
     * Display the specified payment details
     */
    public function show(Payment $payment)
    {
        $payment->load([
            'appointment.user', 
            'appointment.laboratory', 
            'appointment.testType'
        ]);

        return Inertia::render('Admin/Payments/Show', [
            'payment' => $payment,
        ]);
    }

    /**
     * Update the status of a payment
     */
    public function updateStatus(Request $request, Payment $payment)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['completed', 'pending', 'failed', 'refunded'])],
        ]);

        $payment->update([
            'status' => $validated['status'],
        ]);

        return redirect()->back()->with('success', 'Payment status updated successfully');
    }

    /**
     * Get payment statistics
     */
    private function getPaymentStats()
    {
        $now = Carbon::now();
        
        // Total revenue
        $totalRevenue = Payment::where('status', 'completed')->sum('amount');
        
        // Today's revenue
        $todayRevenue = Payment::where('status', 'completed')
            ->whereDate('created_at', $now->toDateString())
            ->sum('amount');
            
        // Last 7 days revenue
        $last7DaysRevenue = Payment::where('status', 'completed')
            ->whereBetween('created_at', [
                $now->copy()->subDays(7)->startOfDay(),
                $now->endOfDay(),
            ])->sum('amount');
            
        // Count of payments by status
        $totalPayments = Payment::count();
        $completedPayments = Payment::where('status', 'completed')->count();
        $pendingPayments = Payment::where('status', 'pending')->count();
        $failedPayments = Payment::where('status', 'failed')->count();
        $refundedPayments = Payment::where('status', 'refunded')->count();
        
        // Average payment value
        $avgPaymentValue = $completedPayments > 0 
            ? $totalRevenue / $completedPayments 
            : 0;
            
        return [
            'totalRevenue' => $totalRevenue,
            'todayRevenue' => $todayRevenue,
            'last7DaysRevenue' => $last7DaysRevenue,
            'totalPayments' => $totalPayments,
            'completedPayments' => $completedPayments,
            'pendingPayments' => $pendingPayments,
            'failedPayments' => $failedPayments,
            'refundedPayments' => $refundedPayments,
            'avgPaymentValue' => $avgPaymentValue,
        ];
    }

    /**
     * Get revenue chart data for the last 30 days
     */
    private function getRevenueChartData()
    {
        $startDate = Carbon::now()->subDays(30)->startOfDay();
        $endDate = Carbon::now()->endOfDay();
        
        $revenues = Payment::where('status', 'completed')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(amount) as total')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();
            
        $result = [];
        $currentDate = $startDate->copy();
        
        // Fill in all dates in the range
        while ($currentDate <= $endDate) {
            $dateString = $currentDate->toDateString();
            $found = false;
            
            foreach ($revenues as $revenue) {
                if ($revenue->date === $dateString) {
                    $result[] = [
                        'date' => $currentDate->format('M d'),
                        'amount' => (float) $revenue->total,
                    ];
                    $found = true;
                    break;
                }
            }
            
            if (!$found) {
                $result[] = [
                    'date' => $currentDate->format('M d'),
                    'amount' => 0,
                ];
            }
            
            $currentDate->addDay();
        }
        
        return $result;
    }

    /**
     * Get payment methods distribution data
     */
    private function getPaymentMethodsData()
    {
        $methodCounts = Payment::select('payment_method', DB::raw('count(*) as count'))
            ->whereNotNull('payment_method')
            ->groupBy('payment_method')
            ->orderBy('count', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'method' => $item->payment_method ?: 'Unknown',
                    'count' => $item->count,
                ];
            });
            
        return $methodCounts;
    }

    /**
     * Get status distribution data
     */
    private function getStatusDistributionData()
    {
        $statusCounts = Payment::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->map(function ($item) {
                return [
                    'status' => $item->status,
                    'count' => $item->count,
                ];
            });
            
        return $statusCounts;
    }
}
