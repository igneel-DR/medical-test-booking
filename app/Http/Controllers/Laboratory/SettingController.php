<?php

namespace App\Http\Controllers\Laboratory;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\WorkingHour;
use Illuminate\Support\Facades\Auth;
use App\Models\Laboratory;
use App\Notifications\NewLabRegistration;
use App\Services\NotificationService;

class SettingController extends Controller
{
    public function index()
    {
        $lab_owner_id = Auth::id();
        error_log("id: ".$lab_owner_id);
        $laboratoryData = Laboratory::where('user_id', $lab_owner_id)->first();
        //error_log("laboratoryData: ".$laboratoryData);
        $WorkingHours = WorkingHour::where('laboratory_id', optional($laboratoryData)->id)->get();
        // If no data found for laboratoryId create default working hours for all days
        error_log("WorkingHours: ".$WorkingHours);
        if ($WorkingHours->isEmpty() && $laboratoryData) {
            $this->createDefaultWorkingHours($laboratoryData->id);
            $WorkingHours = WorkingHour::where('laboratory_id', $laboratoryData->id)->get();
        }
        return Inertia::render("Laboratory/settings/Settings", [
            'laboratory' => $laboratoryData,
            'workingHours' => $WorkingHours
        ]);
    }

    // Create default working hours for all days
    private function createDefaultWorkingHours($laboratoryId)
    {
        $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        foreach ($days as $day) {
            WorkingHour::create([
                'laboratory_id' => $laboratoryId,
                'day' => $day,
                'start_time' => '09:00:00',
                'end_time' => '17:00:00',
                'break_start' => '13:00:00',
                'break_end' => '14:00:00',
                'status' => $day == 'sunday' ? 'closed' : 'open',
                'hours' => '09:00-13:00,14:00-17:00',
            ]);
        }
    }

    public function update(Request $request)
    {
        $lab_owner_id = Auth::id();
        
        // Check if laboratory already exists
        $laboratory = Laboratory::where('user_id', $lab_owner_id)->first();
        $isNewLab = !$laboratory;
        
        if ($laboratory) {
            // Update existing laboratory
            $laboratory->update([
                'name' => $request->name,
                'address' => $request->address,
                'email' => $request->email,
                'phone' => $request->phone,
                'website' => $request->website,
                'description' => $request->description,
                'image' => $request->image,
            ]);
        } else {
            // Create new laboratory
            $laboratory = Laboratory::create([
                'user_id' => $lab_owner_id,
                'name' => $request->name,
                'address' => $request->address,
                'email' => $request->email,
                'phone' => $request->phone,
                'website' => $request->website,
                'description' => $request->description,
                'status' => 'pending',
                'testsAvailable' => 0,
                'totalTests' => 0,
                'appointmentsToday' => 0,
                'staffCount' => 1,
                'rating' => 0,
                'lastUpdated' => now(),
                'image' => $request->image,
                'testCategories' => 'Basic',
            ]);
        }
        
        // If this is a new laboratory, notify all admin users
        if ($isNewLab) {
            NotificationService::notifyAdmins(new NewLabRegistration($laboratory, Auth::user()));
        }
        
        return redirect()->back()->with('success', 'Laboratory settings updated successfully');
    }
}
