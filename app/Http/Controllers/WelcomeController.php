<?php

namespace App\Http\Controllers;

use App\Models\Laboratory;
use App\Models\Review;
use App\Models\TestCategory;
use App\Models\TestPackage;
use App\Models\WorkingHour;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WelcomeController extends Controller
{
    public function index()
    {
        // Get popular laboratories
        $laboratories = Laboratory::where('status', 'active')
            ->take(3)
            ->get(['id', 'name', 'address', 'testsAvailable as tests', 'rating', 'image']);
        
        // Format location from address for simplicity in the frontend
        $laboratories->each(function($lab) {
            $addressParts = explode(',', $lab->address);
            $lab->location = trim(end($addressParts));
            unset($lab->address);
        });

        // Get working hours
        $workingHours = WorkingHour::where('laboratory_id', 1)
            ->get(['day', 'hours']);

        // Get patient reviews/feedback
        $feedbacks = Review::orderBy('rating', 'desc')
            ->take(3)
            ->get(['id', 'text', 'author', 'rating']);

        // Get test categories
        $testCategories = TestCategory::orderBy('count', 'desc')
            ->take(5)
            ->get(['id', 'name', 'count']);

        // Get popular test packages
        $testPackages = TestPackage::where('is_popular', true)
            ->take(3)
            ->get(['name', 'description', 'price']);
        
        // Get a random background image for the hero section

        return Inertia::render('Welcome', [
            'workingHours' => $workingHours,
            'feedbacks' => $feedbacks,
            'availableLabs' => $laboratories,
            'testCategories' => $testCategories,
            'testPackages' => $testPackages
        ]);
    }
}
