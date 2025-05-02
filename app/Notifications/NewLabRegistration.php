<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Laboratory;
use App\Models\User;

class NewLabRegistration extends Notification implements ShouldQueue
{
    use Queueable;

    protected $laboratory;
    protected $owner;

    /**
     * Create a new notification instance.
     */
    public function __construct(Laboratory $laboratory, User $owner)
    {
        $this->laboratory = $laboratory;
        $this->owner = $owner;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New Laboratory Registration')
            ->greeting('Hello Admin,')
            ->line('A new laboratory has registered on the platform and requires approval.')
            ->line('Laboratory Details:')
            ->line('Name: ' . $this->laboratory->name)
            ->line('Address: ' . $this->laboratory->address)
            ->line('Contact: ' . $this->laboratory->phone)
            ->line('Owner: ' . $this->owner->name . ' (' . $this->owner->email . ')')
            ->line('Please review and approve this laboratory as appropriate.')
            ->action('Review Laboratory', url('/admin/labs'))
            ->line('Thank you for your attention to this matter.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New laboratory registration',
            'description' => 'Laboratory "' . $this->laboratory->name . '" has registered and requires approval.',
            'laboratory_id' => $this->laboratory->id,
            'laboratory_name' => $this->laboratory->name,
            'owner_id' => $this->owner->id,
            'owner_name' => $this->owner->name,
            'owner_email' => $this->owner->email,
        ];
    }
}
