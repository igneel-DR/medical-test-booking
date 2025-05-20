<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    public function redirectToGoogle()
    {
        try {
            return Socialite::driver('google')->redirect();
        } catch (Exception $e) {
            Log::error('Google redirect error: ' . $e->getMessage());
            Log::error('Exception class: ' . get_class($e));
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return redirect()->route('login')->with('error', 'Could not connect to Google. Please try again later.');
        }
    }

    public function handleGoogleCallback()
    {
        try {
            // Try to get the Google user information
            try {
                $googleUser = Socialite::driver('google')->stateless()->user();
            } catch (Exception $e) {
                Log::error('Failed to get Google user: ' . $e->getMessage());
                Log::error('Exception class: ' . get_class($e));
                Log::error('Stack trace: ' . $e->getTraceAsString());
                throw new Exception('Could not retrieve user information from Google: ' . $e->getMessage());
            }
            
            // Log the Google user information
            try {
            } catch (Exception $e) {
                Log::warning('Could not log Google user data: ' . $e->getMessage());
            }
            
            // Find or create the user
            $user = User::where('email', $googleUser->email)->first();
            
            if (!$user) {
                try {
                $user = User::create([
                    'name' => $googleUser->name,
                    'email' => $googleUser->email,
                    'google_id' => $googleUser->id,
                    'password' => bcrypt(uniqid()),
                    'email_verified_at' => now(),
                    'role' => 'client',
                ]);
                
                // Create empty user profile
                $user->profile()->create([]);
                
                } catch (Exception $e) {
                    Log::error('Failed to create user: ' . $e->getMessage());
                    Log::error('Exception class: ' . get_class($e));
                    throw new Exception('Failed to create user account: ' . $e->getMessage());
                }
                
                // Log in the user
                Auth::login($user);
                
                // Redirect to registration completion
                return redirect()->route('register.completion');
                
            } else {
                $user->update(['google_id' => $googleUser->id]);
                
                // Log in the user
                Auth::login($user);
                
                // Check if the user has completed their profile
                if (!$user->phone_number || !$user->address) {
                    return redirect()->route('register.completion');
                }
                
                // Determine the redirect route based on user role
                $route = match ($user->role) {
                    'admin' => route('admin.dashboard'),
                    'lab_owner' => route('lab.dashboard'),
                    'assistant' => route('assistant.dashboard'),
                    default => route('client.dashboard')
                };
                
                return redirect()->intended($route)->with('success', 'You have been logged in successfully.');
            }

        } catch (Exception $e) {
            Log::error('Google callback error: ' . $e->getMessage());
            Log::error('Exception class: ' . get_class($e));
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return redirect()->route('login')->with('error', 'Authentication failed. Please try again or use another login method.');
        }
    }
}