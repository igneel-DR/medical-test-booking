<?php

namespace App\Http\Controllers\Laboratory;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Laboratory;
use App\Models\Appointment;
use App\Models\PatientResult;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index (Request $request){

        $AuthID = Auth::id();
        return Inertia::render("Laboratory/Dashboard", [
            "performanceData" => $this->getPerformanceData($request, $AuthID),
            "statsData" => $this->getStats( $AuthID),
            "recentAppointmentsData"=> $this->getRecentAppointments($AuthID),
        ]);
    }

    /**
     * Get the laboratory performance data for charts
     */
    public function getPerformanceData(Request $request, $id)
    {
        // Get the laboratory
        $laboratory = Laboratory::where('user_id', $id)->first();
        
        if (!$laboratory) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        
        $timeframe = $request->input('timeframe', 'weekly');
        $today = Carbon::now();
        
        // Build response data structure
        $responseData = [
            'weekly' => [],
            'monthly' => [],
            'yearly' => []
        ];
        
        // Weekly data (last 7 days)
        if ($timeframe === 'weekly' || $timeframe === 'all') {
            $startDate = $today->copy()->subDays(6);
            
            // Loop through the last 7 days
            for ($i = 0; $i < 7; $i++) {
                $date = $startDate->copy()->addDays($i);
                $dayName = $date->format('D');
                
                // Count appointments for this day
                $appointmentsCount = Appointment::where('laboratory_id', $laboratory->id)
                    ->whereDate('appointment_date', $date->format('Y-m-d'))
                    ->count();
                
                // Count test results for this day
                $testsCount = PatientResult::where('lab_name', $laboratory->name)
                    ->whereDate('report_date', $date->format('Y-m-d'))
                    ->count();
                
                $responseData['weekly'][] = [
                    'name' => $dayName,
                    'tests' => $testsCount,
                    'appointments' => $appointmentsCount
                ];
            }
        }
        
        // Monthly data (last 4 weeks)
        if ($timeframe === 'monthly' || $timeframe === 'all') {
            $startWeek = $today->copy()->startOfWeek()->subWeeks(3);
            
            for ($i = 0; $i < 4; $i++) {
                $weekStart = $startWeek->copy()->addWeeks($i);
                $weekEnd = $weekStart->copy()->endOfWeek();
                $weekLabel = 'Week ' . ($i + 1);
                
                // Count appointments for this week
                $appointmentsCount = Appointment::where('laboratory_id', $laboratory->id)
                    ->whereBetween('appointment_date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')])
                    ->count();
                
                // Count test results for this week
                $testsCount = PatientResult::where('lab_name', $laboratory->name)
                    ->whereBetween('report_date', [$weekStart->format('Y-m-d'), $weekEnd->format('Y-m-d')])
                    ->count();
                
                $responseData['monthly'][] = [
                    'name' => $weekLabel,
                    'tests' => $testsCount,
                    'appointments' => $appointmentsCount
                ];
            }
        }
        
        // Yearly data (last 12 months)
        if ($timeframe === 'yearly' || $timeframe === 'all') {
            $startMonth = $today->copy()->startOfMonth()->subMonths(11);
            
            for ($i = 0; $i < 12; $i++) {
                $month = $startMonth->copy()->addMonths($i);
                $monthName = $month->format('M');
                $monthStart = $month->copy()->startOfMonth();
                $monthEnd = $month->copy()->endOfMonth();
                
                // Count appointments for this month
                $appointmentsCount = Appointment::where('laboratory_id', $laboratory->id)
                    ->whereBetween('appointment_date', [$monthStart->format('Y-m-d'), $monthEnd->format('Y-m-d')])
                    ->count();
                
                // Count test results for this month
                $testsCount = PatientResult::where('lab_name', $laboratory->name)
                    ->whereBetween('report_date', [$monthStart->format('Y-m-d'), $monthEnd->format('Y-m-d')])
                    ->count();
                
                $responseData['yearly'][] = [
                    'name' => $monthName,
                    'tests' => $testsCount,
                    'appointments' => $appointmentsCount
                ];
            }
        }
        
        return $responseData;
    }

    /**
     * Get the laboratory stats for dashboard cards
     */
    public function getStats($id)
    {
        $laboratory = Laboratory::where('user_id', $id)->first();
        if (!$laboratory) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        $today = Carbon::now();
        $startOfMonth = $today->copy()->startOfMonth();
        $startOfLastMonth = $today->copy()->subMonth()->startOfMonth();
        $endOfLastMonth = $today->copy()->subMonth()->endOfMonth();
        $startOfWeek = $today->copy()->startOfWeek();
        $startOfLastWeek = $today->copy()->subWeek()->startOfWeek();
        $endOfLastWeek = $today->copy()->subWeek()->endOfWeek();

        // Total appointments
        $totalAppointments = Appointment::where('laboratory_id', $laboratory->id)->count();
        // Appointments last month
        $appointmentsLastMonth = Appointment::where('laboratory_id', $laboratory->id)
            ->whereBetween('appointment_date', [$startOfLastMonth, $endOfLastMonth])
            ->count();
        // Appointments this month
        $appointmentsThisMonth = Appointment::where('laboratory_id', $laboratory->id)
            ->whereBetween('appointment_date', [$startOfMonth, $today])
            ->count();
        $appointmentsTrend = $appointmentsLastMonth > 0
            ? round((($appointmentsThisMonth - $appointmentsLastMonth) / $appointmentsLastMonth) * 100)
            : 0;

        // Pending results
        $pendingResults = PatientResult::where('lab_name', $laboratory->name)
            ->where('status', 'pending')
            ->count();

        // Tests conducted this month
        $testsConducted = PatientResult::where('lab_name', $laboratory->name)
            ->whereBetween('report_date', [$startOfMonth, $today])
            ->count();
        // Tests conducted last month
        $testsLastMonth = PatientResult::where('lab_name', $laboratory->name)
            ->whereBetween('report_date', [$startOfLastMonth, $endOfLastMonth])
            ->count();
        $testsTrend = $testsLastMonth > 0
            ? round((($testsConducted - $testsLastMonth) / $testsLastMonth) * 100)
            : 0;

        // New patients this week
        $newPatients = Appointment::where('laboratory_id', $laboratory->id)
            ->whereBetween('appointment_date', [$startOfWeek, $today])
            ->distinct('user_id')
            ->count('user_id');
        // New patients last week
        $newPatientsLastWeek = Appointment::where('laboratory_id', $laboratory->id)
            ->whereBetween('appointment_date', [$startOfLastWeek, $endOfLastWeek])
            ->distinct('user_id')
            ->count('user_id');
        $patientsTrend = $newPatientsLastWeek > 0
            ? round((($newPatients - $newPatientsLastWeek) / $newPatientsLastWeek) * 100)
            : 0;

        return [
            'totalAppointments' => $totalAppointments,
            'appointmentsTrend' => $appointmentsTrend,
            'pendingResults' => $pendingResults,
            'testsConducted' => $testsConducted,
            'testsTrend' => $testsTrend,
            'newPatients' => $newPatients,
            'patientsTrend' => $patientsTrend,
        ];
    }

    /**
     * Get recent appointments for the laboratory dashboard
     */
    public function getRecentAppointments( $id)
    {
        // Get the laboratory for the authenticated user
        $laboratory = Laboratory::where('user_id', $id)->first();
        
        if (!$laboratory) {
            return response()->json(['error' => 'Laboratory not found'], 404);
        }
        
        // Get today and tomorrow dates
        $today = Carbon::today();
        $tomorrow = Carbon::tomorrow();
        
        // Get appointments for today and tomorrow
        $appointments = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->whereBetween('appointment_date', [$today, $tomorrow])
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->limit(5)
            ->get();

        // Transform appointments data for frontend
        $transformedAppointments = $appointments->map(function ($appointment) {
            return [
                'id' => $appointment->id,
                'patientName' => $appointment->user->name,
                'patientId' => 'P' . str_pad($appointment->user_id, 5, '0', STR_PAD_LEFT),
                'testName' => $appointment->testType->name,
                'date' => $appointment->appointment_date->format('Y-m-d'),
                'time' => Carbon::parse($appointment->appointment_time)->format('h:i A'),
                'status' => $appointment->status,
                'patientAge' => $appointment->user->profile->age ?? null,
                'patientGender' => $appointment->user->profile->gender ?? null,
                'patientPhone' => $appointment->user->profile->phone_number ?? null,
                'patientEmail' => $appointment->user->email,
                'notes' => $appointment->notes,
            ];
        });
        
        return $transformedAppointments;
    }
}
