<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Notifications\Notification;

class NotificationService
{
    /**
     * Send a notification to all admin users
     *
     * @param Notification $notification
     * @return void
     */
    public static function notifyAdmins(Notification $notification)
    {
        User::where('role', 'admin')->get()->each(function($admin) use ($notification) {
            $admin->notify($notification);
        });
    }

    /**
     * Send a notification to all lab owners
     *
     * @param Notification $notification
     * @return void
     */
    public static function notifyLabOwners(Notification $notification)
    {
        User::where('role', 'lab_owner')->get()->each(function($labOwner) use ($notification) {
            $labOwner->notify($notification);
        });
    }

    /**
     * Send a notification to multiple users by their IDs
     *
     * @param Notification $notification
     * @param array $userIds
     * @return void
     */
    public static function notifyUsers(Notification $notification, array $userIds)
    {
        User::whereIn('id', $userIds)->get()->each(function($user) use ($notification) {
            $user->notify($notification);
        });
    }
} 