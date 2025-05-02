<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class DoctorNote extends Notification implements ShouldQueue
{
    use Queueable;

    protected $note;
    protected $doctorName;

    /**
     * Create a new notification instance.
     */
    public function __construct($note, $doctorName)
    {
        $this->note = $note;
        $this->doctorName = $doctorName;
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
            ->subject('New Doctor Note Added')
            ->line('Dr. ' . $this->doctorName . ' has added a note to your results.')
            ->action('View Note', url('/patient/results'))
            ->line('Thank you for using our application!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Doctor\'s note',
            'description' => 'Dr. ' . $this->doctorName . ' has added a note to your recent test results',
            'note_id' => $this->note->id,
        ];
    }
}
