<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Events\UserStatusChanged;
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
            $user = Auth::user();
            $userId = $user->id;
            
            // Only update if the last activity was more than 5 minutes ago
            if (!$user->last_active_at || $user->last_active_at->diffInMinutes(now()) >= 5) {
                // Use direct DB update for simplicity
                DB::table('users')
                    ->where('id', $userId)
                    ->update(['last_active_at' => now()]);
                
                // Broadcast user status
                event(new UserStatusChanged($user, 'online'));
            }
        }

        return $next($request);
    }
} 