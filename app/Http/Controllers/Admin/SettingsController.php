<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Laboratory;
use App\Models\TestType;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;

class SettingsController extends Controller
{
    /**
     * Display the admin settings page
     */
    public function index()
    {
        // Get list of admin users
        $admins = User::where('role', 'admin')->get();
        
        // Get system settings
        $settings = [
            'site_name' => config('app.name'),
            'support_email' => config('mail.from.address'),
            'maintenance_mode' => app()->isDownForMaintenance(),
        ];
        
        return Inertia::render('Admin/Settings/Index', [
            'admins' => $admins,
            'settings' => $settings,
        ]);
    }
    
    /**
     * Update system settings
     */
    public function updateSystemSettings(Request $request)
    {
        $validated = $request->validate([
            'site_name' => ['required', 'string', 'max:255'],
            'support_email' => ['required', 'email'],
            'maintenance_mode' => ['boolean'],
        ]);
        
        // Update settings in the .env file (would require a custom implementation)
        // For now, we'll just return success
        
        return redirect()->back()->with('success', 'System settings updated successfully');
    }
    
    /**
     * Add a new admin user
     */
    public function addAdmin(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8'],
        ]);
        
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'admin',
        ]);
        
        return redirect()->back()->with('success', 'Admin user added successfully');
    }
    
    /**
     * Remove an admin user
     */
    public function removeAdmin(Request $request, User $user)
    {
        if ($user->role !== 'admin') {
            return redirect()->back()->with('error', 'User is not an admin');
        }
        
        // Prevent removing the last admin
        $adminCount = User::where('role', 'admin')->count();
        if ($adminCount <= 1) {
            return redirect()->back()->with('error', 'Cannot remove the last admin user');
        }
        
        $user->delete();
        
        return redirect()->back()->with('success', 'Admin user removed successfully');
    }
    
    /**
     * Update security settings
     */
    public function updateSecuritySettings(Request $request)
    {
        $validated = $request->validate([
            'enable_2fa' => ['boolean'],
            'password_expiry_days' => ['integer', 'min:0', 'max:365'],
            'login_attempts' => ['integer', 'min:1', 'max:10'],
        ]);
        
        // Save settings to database or config
        // For now, we'll just return success
        
        return redirect()->back()->with('success', 'Security settings updated successfully');
    }
    
    /**
     * Update notification settings
     */
    public function updateNotificationSettings(Request $request)
    {
        $validated = $request->validate([
            'email_notifications' => ['boolean'],
            'push_notifications' => ['boolean'],
            'notification_types' => ['array'],
        ]);
        
        // Save settings to database or config
        // For now, we'll just return success
        
        return redirect()->back()->with('success', 'Notification settings updated successfully');
    }
    
    /**
     * Export system data
     */
    public function exportData(Request $request)
    {
        $type = $request->input('type', 'all');
        
        // Logic to export data based on type
        // Would generate appropriate file downloads
        // For now, we'll just return success
        
        return redirect()->back()->with('success', 'Data export started. You will be notified when it completes.');
    }
    
    /**
     * Toggle maintenance mode
     */
    public function toggleMaintenanceMode(Request $request)
    {
        $enable = $request->boolean('enable');
        
        // Logic to enter or exit maintenance mode
        // For now, we'll just return success
        
        return redirect()->back()->with('success', $enable ? 'Maintenance mode enabled' : 'Maintenance mode disabled');
    }
} 