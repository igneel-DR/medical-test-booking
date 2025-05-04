<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'client',
        ]);

        // Create empty user profile
        $user->profile()->create([]);

        event(new Registered($user));

        Auth::login($user);

        return redirect()->route('register.completion');
    }
    
    /**
     * Show the registration completion page.
     */
    public function showCompletion(): Response
    {
        return Inertia::render('auth/register-completion');
    }
    
    /**
     * Handle the registration completion request.
     */
    public function storeCompletion(Request $request): RedirectResponse
    {
        $user = Auth::user();
        
        $request->validate([
            'phone_number' => 'required|string|max:20',
            'address' => 'required|string|max:255',
            'gender' => ['required', 'string', 'in:male,female,other'],
        ]);
        
        $user->profile->update([
            'phone_number' => $request->phone_number,
            'address' => $request->address,
            'gender' => $request->gender,
        ]);
        
        // Determine the redirect route based on user role
        $route = match ($user->role) {
            'admin' => route('admin.dashboard'),
            'lab_owner' => route('lab.dashboard'),
            'assistant' => route('assistant.dashboard'),
            default => route('client.dashboard')
        };
        
        return redirect()->intended($route)->with('success', 'Your profile has been completed successfully.');
    }
}
