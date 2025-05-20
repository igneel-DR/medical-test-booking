<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Events\UserStatusChanged;
use App\Models\User;
use Symfony\Component\HttpFoundation\Response;

class UpdateUserLastActive
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $userId = Auth::id();
            
            // If this is the first request of the session, always update status
            $sessionKey = 'user_' . $userId . '_online';
            $userWasOnline = session()->has($sessionKey);
            
            // Get the current timestamp
            $now = now();
            
            // Update if this is the first visit or if it's been more than 1 minute
            $shouldUpdate = !$userWasOnline;
            
            if (!$shouldUpdate) {
                // Get the last active time from DB directly
                $user = User::find($userId);
                if (!$user || !$user->last_active_at || $user->last_active_at->diffInMinutes($now) >= 1) {
                    $shouldUpdate = true;
                }
            }
            
            if ($shouldUpdate) {
                // Mark the user as online in this session
                session()->put($sessionKey, true);
                
                // Update the last_active_at timestamp
                DB::table('users')
                    ->where('id', $userId)
                    ->update(['last_active_at' => $now]);
                
                // Get a fresh instance of the User model
                $user = User::find($userId);
                
                // Only broadcast if we have a valid user
                if ($user) {
                    event(new UserStatusChanged($user, 'online'));
                }
            }
        }

        return $next($request);
    }
} 