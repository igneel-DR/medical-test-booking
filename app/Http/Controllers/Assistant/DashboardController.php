<?php

namespace App\Http\Controllers\Assistant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Appointment;
use App\Models\Payment;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $assistant = Auth::user()->assistant;
        
        if (!$assistant) {
            return redirect()->route('login')
                ->with('error', 'You are not assigned to any laboratory. Please contact administrator.');
        }
        
        $laboratory = $assistant->laboratory;
        
        // Get today's appointments
        $today = Carbon::today();
        $todayAppointments = Appointment::where('laboratory_id', $laboratory->id)
            ->whereDate('appointment_date', $today)
            ->count();
            
        // Get upcoming appointments (next 7 days)
        $nextWeek = Carbon::today()->addDays(7);
        $upcomingAppointments = Appointment::where('laboratory_id', $laboratory->id)
            ->whereDate('appointment_date', '>', $today)
            ->whereDate('appointment_date', '<=', $nextWeek)
            ->count();
            
        // Get pending appointments
        $pendingAppointments = Appointment::where('laboratory_id', $laboratory->id)
            ->where('status', 'pending')
            ->count();
            
        // Get total appointments
        $totalAppointments = Appointment::where('laboratory_id', $laboratory->id)
            ->count();
            
        // Get total payments
        $totalPayments = Payment::whereHas('appointment', function ($query) use ($laboratory) {
            $query->where('laboratory_id', $laboratory->id);
        })->sum('amount');
        
        // Get recent appointments
        $recentAppointments = Appointment::with(['user', 'testType'])
            ->where('laboratory_id', $laboratory->id)
            ->orderBy('appointment_date', 'desc')
            ->orderBy('appointment_time', 'desc')
            ->limit(5)
            ->get();
            
        return Inertia::render('Assistant/Dashboard', [
            'laboratory' => $laboratory,
            'stats' => [
                'todayAppointments' => $todayAppointments,
                'upcomingAppointments' => $upcomingAppointments,
                'pendingAppointments' => $pendingAppointments,
                'totalAppointments' => $totalAppointments,
                'totalPayments' => $totalPayments,
            ],
            'recentAppointments' => $recentAppointments,
        ]);
    }
}
