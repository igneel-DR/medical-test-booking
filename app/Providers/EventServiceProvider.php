<?php

namespace App\Providers;

use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Listeners\SendEmailVerificationNotification;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Broadcast;

class EventServiceProvider extends ServiceProvider
{
    /**
     * The event to listener mappings for the application.
     *
     * @var array<class-string, array<int, class-string>>
     */
    protected $listen = [
        Registered::class => [
            SendEmailVerificationNotification::class,
        ],
        Logout::class => [],
    ];

    /**
     * Register any events for your application.
     */
    public function boot(): void
    {
        // Register broadcast channels
        Broadcast::routes(['middleware' => ['web', 'auth']]);
        
        // Private chat channel - users can only listen to their own messages
        Broadcast::channel('chat.{id}', function ($user, $id) {
            return (int) $user->id === (int) $id;
        });
        
        // Presence channel for typing indicators and user presence
        Broadcast::channel('chat.presence.{conversationId}', function ($user, $conversationId) {
            // Extract the two user IDs from the conversation ID
            $userIds = explode('-', $conversationId);
            
            // Only allow users who are part of this conversation
            if (count($userIds) === 2 && 
                ((int) $userIds[0] === $user->id || (int) $userIds[1] === $user->id)) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'profile_photo' => $user->profile_photo
                ];
            }
            
            return false;
        });
        
        // User status channel - public channel for user status updates
        Broadcast::channel('user-status', function ($user) {
            return true;
        });
    }

    /**
     * Determine if events and listeners should be automatically discovered.
     */
    public function shouldDiscoverEvents(): bool
    {
        return false;
    }
} 