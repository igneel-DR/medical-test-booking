<?php

namespace App\Http\Controllers\Visitor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Laboratory;
use App\Models\TestType;
use App\Models\Assistant;
use Inertia\Inertia;

class LaboratoryController extends Controller
{
    /**
     * Display a list of all laboratories
     */
    public function index()
    {
        $laboratories = Laboratory::where('status', 'active')
            ->select('id', 'name', 'address', 'image', 'rating', 'testsAvailable')
            ->get()
            ->map(function ($lab) {
                return [
                    'id' => $lab->id,
                    'name' => $lab->name,
                    'location' => $lab->address,
                    'image' => $lab->image,
                    'rating' => $lab->rating,
                    'tests' => $lab->testsAvailable,
                ];
            });

        return Inertia::render('Visitor/Laboratories', [
            'laboratories' => $laboratories
        ]);
    }

    /**
     * Display details of a specific laboratory
     */
    public function show($id)
    {
        $laboratory = Laboratory::with(['testTypes', 'owner', 'assistants.user'])
            ->findOrFail($id);
        
        // Check if laboratory is active
        if ($laboratory->status !== 'active') {
            return redirect()->route('labs.index')
                ->with('error', 'This laboratory is currently not available.');
        }
        
        // Format the test categories
        $testCategories = [];
        if ($laboratory->testCategories) {
            $categories = explode(',', $laboratory->testCategories);
            foreach ($categories as $category) {
                $testCategories[] = [
                    'name' => trim($category)
                ];
            }
        }
        
        // Format the test types with prices
        $testTypes = $laboratory->testTypes->map(function ($test) {
            return [
                'id' => $test->id,
                'name' => $test->name,
                'description' => $test->description,
                'price' => $test->pivot->price,
                'category' => $test->category
            ];
        });
        
        // Format the assistants
        $assistants = $laboratory->assistants->map(function ($assistant) {
            return [
                'id' => $assistant->id,
                'name' => $assistant->user ? $assistant->user->name : 'Unknown',
                'position' => $assistant->position,
                'status' => $assistant->status
            ];
        })->where('status', 'active')->values();
        
        $labDetails = [
            'id' => $laboratory->id,
            'name' => $laboratory->name,
            'address' => $laboratory->address,
            'image' => $laboratory->image,
            'description' => $laboratory->description ?? 'No description available',
            'rating' => $laboratory->rating,
            'testsAvailable' => $laboratory->testsAvailable,
            'testCategories' => $testCategories,
            'testTypes' => $testTypes,
            'assistants' => $assistants,
            'contactPerson' => $laboratory->contactPerson,
            'email' => $laboratory->email ?? $laboratory->owner->email,
            'phone' => $laboratory->phone,
            'operatingHours' => $laboratory->operatingHours
        ];

        return Inertia::render('Visitor/LaboratoryDetails', [
            'laboratory' => $labDetails
        ]);
    }
} 