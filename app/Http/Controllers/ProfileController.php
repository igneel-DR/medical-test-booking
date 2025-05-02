<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProfileController extends Controller
{
    /**
     * Display the profile settings page
     */
    public function edit()
    {
        $user = Auth::user();
        
        return Inertia::render('Profile/Edit', [
            'user' => $user,
            'profile' => $user->profile,
        ]);
    }
    
    /**
     * Update the user's profile information
     */
    public function update(Request $request)
    {
        $user = Auth::user();
        
        // Validate base user data
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
        ]);
        
        // Update user data
        $user->update($validated);
        
        // Validate profile data
        $profileData = $request->validate([
            'phone_number' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:100'],
            'date_of_birth' => ['nullable', 'date'],
            'occupation' => ['nullable', 'string', 'max:100'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_number' => ['nullable', 'string', 'max:20'],
            'preferred_language' => ['nullable', 'string', 'max:50'],
        ]);
        
        // Add client-specific validation if user is a client
        if ($user->isClient()) {
            $clientProfileData = $request->validate([
                'medical_history' => ['nullable', 'string'],
                'allergies' => ['nullable', 'string'],
                'current_medications' => ['nullable', 'string'],
                'blood_type' => ['nullable', 'string', 'max:5'],
                'height' => ['nullable', 'string', 'max:20'],
                'weight' => ['nullable', 'string', 'max:20'],
            ]);
            
            $profileData = array_merge($profileData, $clientProfileData);
        }
        
        // Handle avatar upload
        if ($request->hasFile('avatar')) {
            $request->validate([
                'avatar' => ['image', 'max:2048'], // Max 2MB
            ]);
            
            // Delete old avatar if exists
            if ($user->profile->avatar) {
                Storage::disk('public')->delete($user->profile->avatar);
            }
            
            // Store new avatar
            $path = $request->file('avatar')->store('avatars', 'public');
            $profileData['avatar'] = $path;
        }
        
        // Update profile
        $user->profile->update($profileData);
        
        return redirect()->back()->with('success', 'Profile updated successfully.');
    }
} 