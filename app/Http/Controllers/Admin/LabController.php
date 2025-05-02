<?php

namespace App\Http\Controllers\admin;

use App\Http\Controllers\Controller;
use App\Models\Laboratory;
use Illuminate\Http\Request;
use inertia\Inertia;

class LabController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $Laboratories = Laboratory::paginate(1);
        return inertia::render('Admin/Manage-Labs/ManageLabs', ["laboratories"=>$Laboratories]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        error_log("Hello1");
        error_log($request);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'testsAvailable' => 'required|integer|min:0',
            'totalTests' => 'required|integer|min:0',
            'appointmentsToday' => 'required|integer|min:0',
            'staffCount' => 'required|integer|min:0',
            'rating' => 'required|numeric|min:0|max:5',
            'lastUpdated' => 'required|date',
            'image' => 'nullable|string',
            'testCategories' => 'required|string'
        ]);


        Laboratory::create($validated);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id){}

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id){}

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $labo = Laboratory::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'testsAvailable' => 'required|integer|min:0',
            'totalTests' => 'required|integer|min:0',
            'appointmentsToday' => 'required|integer|min:0',
            'staffCount' => 'required|integer|min:0',
            'rating' => 'required|numeric|min:0|max:5',
            'lastUpdated' => 'required|date',
            'image' => 'nullable|string',
            'testCategories' => 'required|string'
        ]);

        $labo->update($validated);
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $labo = Laboratory::find($id);
        $labo->delete();
    }
}
