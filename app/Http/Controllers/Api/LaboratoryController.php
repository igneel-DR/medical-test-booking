<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Laboratory;
use App\Models\WorkingHour;
use Illuminate\Http\Request;

class LaboratoryController extends Controller
{
    /**
     * Get all active laboratories
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        $laboratories = Laboratory::where('status', 'active')->get();
        
        error_log("Laboratories");
        error_log(json_encode($laboratories));
        return response()->json($laboratories);
    }
    
    /**
     * Get working hours for a specific laboratory
     *
     * @param int $laboratoryId
     * @return \Illuminate\Http\JsonResponse
     */
    public function getWorkingHours($laboratoryId)
    {
        $workingHours = WorkingHour::where('laboratory_id', $laboratoryId)
            ->where('day', 'default')
            ->first();
        
        if (!$workingHours) {
            return response()->json(['hours' => '']);
        }
        
        return response()->json(['hours' => $workingHours->hours]);
    }
}
