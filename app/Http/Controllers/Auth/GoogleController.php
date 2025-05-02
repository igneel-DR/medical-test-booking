<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    public function redirectToGoogle()
    {
        return Socialite::driver('google')->redirect();
    }

    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')->user();
            $user = User::where('email', $googleUser->email)->first();

            if (!$user) {
                $user = User::create([
                    'name' => $googleUser->name,
                    'email' => $googleUser->email,
                    'google_id' => $googleUser->id,
                    'password' => bcrypt(uniqid()), // Random password since we're using Google auth
                    'email_verified_at' => now(), // Google emails are already verified
                    'role' => 'client', // Add default role
                ]);
            } else {
                $user->update(['google_id' => $googleUser->id]);
            }

            Auth::login($user);

            $route = match ($user->role) {
                'admin' => route('admin.dashboard'),
                'lab_owner' => route('lab.dashboard'),
                'doctor' => route('doctor.dashboard'),
                default => route('client.dashboard')
            };
    
            return redirect()->intended($route)->with('message', 'You have been logged in successfully.');

        } catch (\Exception $e) {
            return redirect()->route('login')->with('message', 'Authentication failed: ' . $e->getMessage());
        }
    }
} 