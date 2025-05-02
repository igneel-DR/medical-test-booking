<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;

class AppointmentCancelled extends Notification implements ShouldQueue
{
    use Queueable;

    protected $appointment;
    protected $clientName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Appointment $appointment, string $clientName)
    {
        $this->appointment = $appointment;
        $this->clientName = $clientName;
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
        $formattedDate = $this->appointment->appointment_date->format('l, F j, Y');
        $formattedTime = \Carbon\Carbon::parse($this->appointment->appointment_time)->format('h:i A');

        return (new MailMessage)
            ->subject('Appointment Cancellation Notice')
            ->greeting('Hello!')
            ->line('An appointment at your laboratory has been cancelled by the client.')
            ->line('Details of the cancelled appointment:')
            ->line('Client: ' . $this->clientName)
            ->line('Test: ' . $this->appointment->testType->name)
            ->line('Date: ' . $formattedDate)
            ->line('Time: ' . $formattedTime)
            ->line('This time slot is now available for other appointments.')
            ->action('View Schedule', url('/laboratory/appointments'))
            ->line('Thank you for your attention to this update.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $formattedDate = $this->appointment->appointment_date->format('Y-m-d');
        $formattedTime = \Carbon\Carbon::parse($this->appointment->appointment_time)->format('h:i A');

        return [
            'title' => 'Appointment cancelled',
            'description' => $this->clientName . ' has cancelled their ' . $this->appointment->testType->name . ' appointment scheduled for ' . $formattedDate . ' at ' . $formattedTime,
            'appointment_id' => $this->appointment->id,
            'client_name' => $this->clientName,
            'date' => $formattedDate,
            'time' => $formattedTime,
            'test_name' => $this->appointment->testType->name,
        ];
    }
}
