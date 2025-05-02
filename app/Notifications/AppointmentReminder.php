<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;
use App\Models\User;

class AppointmentReminder extends Notification implements ShouldQueue
{
    use Queueable;
    
    protected $appointment;
    protected $message;
    protected $sender;

    /**
     * Create a new notification instance.
     */
    public function __construct(Appointment $appointment, string $message, User $sender)
    {
        $this->appointment = $appointment;
        $this->message = $message;
        $this->sender = $sender;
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
        $appointment = $this->appointment;
        $laboratory = $appointment->laboratory;
        $testType = $appointment->testType;
        
        return (new MailMessage)
            ->subject('Reminder: Upcoming Medical Test Appointment')
            ->greeting('Hello, ' . $notifiable->name . '!')
            ->line($this->message)
            ->line('Appointment Details:')
            ->line('Test: ' . $testType->name)
            ->line('Laboratory: ' . $laboratory->name)
            ->line('Date: ' . $appointment->appointment_date->format('l, F j, Y'))
            ->line('Time: ' . substr($appointment->appointment_time, 0, 5))
            ->line('PIN Code: ' . $appointment->pin_code)
            ->line('Please bring your PIN code with you to verify your appointment at the laboratory.')
            ->action('View Appointment Details', url('/patient/appointments'))
            ->line('Thank you for choosing our service!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $appointment = $this->appointment;
        
        return [
            'id' => $appointment->id,
            'title' => 'Appointment Reminder',
            'message' => $this->message,
            'type' => 'appointment_reminder',
            'appointment_id' => $appointment->id,
            'laboratory_id' => $appointment->laboratory_id,
            'test_type_id' => $appointment->test_type_id,
            'sender_id' => $this->sender->id,
            'sender_name' => $this->sender->name,
        ];
    }
}
