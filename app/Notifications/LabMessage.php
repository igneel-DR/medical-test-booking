<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LabMessage extends Notification implements ShouldQueue
{
    use Queueable;

    protected $labName;
    protected $subject;
    protected $message;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $labName, string $subject, string $message)
    {
        $this->labName = $labName;
        $this->subject = $subject;
        $this->message = $message;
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
            ->subject($this->subject)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line('You have received a message from ' . $this->labName . ':')
            ->line($this->message)
            ->line('Thank you for using our platform!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'lab_message',
            'lab_name' => $this->labName,
            'subject' => $this->subject,
            'message' => $this->message,
        ];
    }
} 