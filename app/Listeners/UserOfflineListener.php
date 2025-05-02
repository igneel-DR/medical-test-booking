<?php

namespace App\Listeners;

use App\Events\UserStatusChanged;
use App\Models\User;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\DB;

class UserOfflineListener
{
    /**
     * Handle the event.
     */
    public function handle(Logout $event): void
    {
        if ($event->user) {
            // Mark user as offline
            $user = $event->user;
            
            // Update last_active_at in the database
            DB::table('users')
                ->where('id', $user->id)
                ->update(['last_active_at' => now()]);
            
            // Broadcast the offline status
            event(new UserStatusChanged($user, 'offline'));
        }
    }
} 