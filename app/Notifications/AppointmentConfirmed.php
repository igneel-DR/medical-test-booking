<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;

class AppointmentConfirmed extends Notification implements ShouldQueue
{
    use Queueable;

    protected $appointment;
    protected $laboratoryName;

    /**
     * Create a new notification instance.
     */
    public function __construct(Appointment $appointment, string $laboratoryName)
    {
        $this->appointment = $appointment;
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
        $formattedDate = $this->appointment->appointment_date->format('l, F j, Y');
        $formattedTime = \Carbon\Carbon::parse($this->appointment->appointment_time)->format('h:i A');

        return (new MailMessage)
            ->subject('Your Appointment Has Been Confirmed')
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Your appointment has been confirmed by ' . $this->laboratoryName . '.')
            ->line('Details:')
            ->line('Test: ' . $this->appointment->testType->name)
            ->line('Date: ' . $formattedDate)
            ->line('Time: ' . $formattedTime)
            ->line('Location: ' . $this->laboratoryName)
            ->line('Please arrive 15 minutes before your appointment time.')
            ->action('View Appointment', url('/patient/appointments'))
            ->line('Thank you for using our service!');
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
            'title' => 'Appointment confirmed',
            'description' => 'Your ' . $this->appointment->testType->name . ' appointment at ' . $this->laboratoryName . ' on ' . $formattedDate . ' at ' . $formattedTime . ' has been confirmed.',
            'appointment_id' => $this->appointment->id,
            'laboratory_name' => $this->laboratoryName,
            'date' => $formattedDate,
            'time' => $formattedTime,
            'test_name' => $this->appointment->testType->name,
        ];
    }
}
