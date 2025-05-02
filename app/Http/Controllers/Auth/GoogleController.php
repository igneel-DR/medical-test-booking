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
            return Socialite::driver('google')->stateless()->redirect();
        } catch (Exception $e) {
            Log::error('Google redirect error: ' . $e->getMessage());
            Log::error('Exception class: ' . get_class($e));
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return redirect()->route('login')->with('error', 'Could not connect to Google. Please try again later.');
        }
    }

    public function handleGoogleCallback()
    {
        Log::info('Google callback received');
        try {
            // Try to get the Google user information
            try {
                $googleUser = Socialite::driver('google')->stateless()->user();
                Log::info('Google user data retrieved successfully');
            } catch (Exception $e) {
                Log::error('Failed to get Google user: ' . $e->getMessage());
                Log::error('Exception class: ' . get_class($e));
                Log::error('Stack trace: ' . $e->getTraceAsString());
                throw new Exception('Could not retrieve user information from Google: ' . $e->getMessage());
            }
            
            // Log the Google user information
            try {
            Log::info('Google user: ' . json_encode($googleUser));
            } catch (Exception $e) {
                Log::warning('Could not log Google user data: ' . $e->getMessage());
            }
            
            // Find or create the user
            $user = User::where('email', $googleUser->email)->first();
            Log::info('User lookup complete: ' . ($user ? 'User found' : 'User not found'));
            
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
                    Log::info('User created successfully with ID: ' . $user->id);
                } catch (Exception $e) {
                    Log::error('Failed to create user: ' . $e->getMessage());
                    Log::error('Exception class: ' . get_class($e));
                    throw new Exception('Failed to create user account: ' . $e->getMessage());
                }
            } else {
                Log::info('User already exists with ID: ' . $user->id);
                $user->update(['google_id' => $googleUser->id]);
            }

            // Log in the user
            Auth::login($user);
            Log::info('User logged in successfully with ID: ' . $user->id);
            
            // Determine the redirect route based on user role
            $route = match ($user->role) {
                'admin' => route('admin.dashboard'),
                'lab_owner' => route('lab.dashboard'),
                'assistant' => route('assistant.dashboard'),
                default => route('client.dashboard')
            };
            Log::info('Redirecting to: ' . $route);
    
            return redirect()->intended($route)->with('success', 'You have been logged in successfully.');

        } catch (Exception $e) {
            Log::error('Google callback error: ' . $e->getMessage());
            Log::error('Exception class: ' . get_class($e));
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return redirect()->route('login')->with('error', 'Authentication failed. Please try again or use another login method.');
        }
    }
} 