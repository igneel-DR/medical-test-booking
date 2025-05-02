<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;

class AppointmentBooked extends Notification implements ShouldQueue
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
            ->subject('New Appointment Request')
            ->greeting('Hello!')
            ->line('A new appointment has been requested at your laboratory.')
            ->line('Details:')
            ->line('Client: ' . $this->clientName)
            ->line('Test: ' . $this->appointment->testType->name)
            ->line('Date: ' . $formattedDate)
            ->line('Time: ' . $formattedTime)
            ->line('Please review and confirm this appointment in your laboratory dashboard.')
            ->action('Review Appointment', url('/laboratory/appointments'))
            ->line('Thank you for your prompt attention to this request.');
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
            'title' => 'New appointment request',
            'description' => $this->clientName . ' has requested a ' . $this->appointment->testType->name . ' appointment on ' . $formattedDate . ' at ' . $formattedTime,
            'appointment_id' => $this->appointment->id,
            'client_name' => $this->clientName,
            'date' => $formattedDate,
            'time' => $formattedTime,
            'test_name' => $this->appointment->testType->name,
        ];
    }
}
