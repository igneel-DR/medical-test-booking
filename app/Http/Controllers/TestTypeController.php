<?php

namespace App\Http\Controllers;

use App\Models\TestType;
use Illuminate\Http\JsonResponse;

class TestTypeController extends Controller
{
    /**
     * Display a listing of test types.
     */
    public function index(): JsonResponse
    {
        $testTypes = TestType::all();
        return response()->json($testTypes);
    }
} 