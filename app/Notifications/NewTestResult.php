<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NewTestResult extends Notification implements ShouldQueue
{
    use Queueable;

    protected $result;
    protected $laboratoryName;

    /**
     * Create a new notification instance.
     */
    public function __construct($result, string $laboratoryName)
    {
        $this->result = $result;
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
            ->subject('Your Test Results Are Ready')
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Your test results from ' . $this->laboratoryName . ' are now ready for viewing.')
            ->line('Test: ' . $this->result->testType->name)
            ->line('Date: ' . $this->result->created_at->format('l, F j, Y'))
            ->action('View Results', url('/patient/results/' . $this->result->id))
            ->line('Please consult with your healthcare provider to interpret these results.')
            ->line('Thank you for choosing our services.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Test results ready',
            'description' => 'Your ' . $this->result->testType->name . ' test results from ' . $this->laboratoryName . ' are now available.',
            'result_id' => $this->result->id,
            'laboratory_name' => $this->laboratoryName,
            'test_name' => $this->result->testType->name,
        ];
    }
}
