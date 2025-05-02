<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\PatientResult;
use App\Models\TestType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        
        // Get upcoming appointments
        $upcomingAppointments = Appointment::with(['testType', 'laboratory'])
            ->where('user_id', $user->id)
            ->where('status', '!=', 'cancelled')
            ->where('appointment_date', '>=', now())
            ->orderBy('appointment_date')
            ->get();

        // Get recent test results
        $recentResults = PatientResult::with(['testType'])
            ->where('patient_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        // Get test types for booking
        $testTypes = TestType::where('is_active', true)->get();

        // Calculate health metrics (mock data for now)
        $healthMetrics = $this->getHealthMetricsData();

        return Inertia::render('Client/Dashboard', [
            'upcomingAppointments' => $upcomingAppointments,
            'recentResults' => $recentResults,
            'testTypes' => $testTypes,
            'healthMetrics' => $healthMetrics,
        ]);
    }

    public function getTestTypes()
    {
        $testTypes = TestType::where('is_active', true)
            ->with('laboratories')
            ->get();

        return response()->json($testTypes);
    }

    public function getHealthMetrics()
    {
        $healthMetrics = $this->getHealthMetricsData();
        return response()->json($healthMetrics);
    }

    private function getHealthMetricsData()
    {
        return [
            [
                'name' => 'Blood Pressure',
                'value' => 120,
                'unit' => 'mmHg',
                'status' => 'normal',
                'change' => -5,
                'trend' => 'down',
            ],
            [
                'name' => 'Cholesterol',
                'value' => 210,
                'unit' => 'mg/dL',
                'status' => 'warning',
                'change' => 10,
                'trend' => 'up',
            ],
            [
                'name' => 'Blood Sugar',
                'value' => 95,
                'unit' => 'mg/dL',
                'status' => 'normal',
                'change' => 0,
                'trend' => 'stable',
            ],
            [
                'name' => 'BMI',
                'value' => 24.5,
                'unit' => '',
                'status' => 'normal',
                'change' => -0.5,
                'trend' => 'down',
            ],
        ];
    }
}
