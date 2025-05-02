<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ContactAssistantMessage extends Notification implements ShouldQueue
{
    use Queueable;

    protected $senderName;
    protected $senderEmail;
    protected $subject;
    protected $message;
    protected $laboratoryName;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $senderName, string $senderEmail, string $subject, string $message, string $laboratoryName)
    {
        $this->senderName = $senderName;
        $this->senderEmail = $senderEmail;
        $this->subject = $subject;
        $this->message = $message;
        $this->laboratoryName = $laboratoryName;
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
            ->subject("Contact Request: {$this->subject}")
            ->greeting("Hello {$notifiable->name},")
            ->line("You have received a contact request for {$this->laboratoryName}.")
            ->line("From: {$this->senderName} ({$this->senderEmail})")
            ->line("Subject: {$this->subject}")
            ->line("Message:")
            ->line($this->message)
            ->action('Reply by Email', "mailto:{$this->senderEmail}")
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
            'type' => 'contact_assistant',
            'sender_name' => $this->senderName,
            'sender_email' => $this->senderEmail,
            'subject' => $this->subject,
            'message' => $this->message,
            'laboratory_name' => $this->laboratoryName,
        ];
    }
} 