<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;
use Carbon\Carbon;

class AppointmentRescheduled extends Notification implements ShouldQueue
{
    use Queueable;

    protected $appointment;
    protected $laboratoryName;
    protected $oldDate;
    protected $oldTime;

    /**
     * Create a new notification instance.
     */
    public function __construct(Appointment $appointment, string $laboratoryName, $oldDate, $oldTime)
    {
        $this->appointment = $appointment;
        $this->laboratoryName = $laboratoryName;
        $this->oldDate = $oldDate;
        $this->oldTime = $oldTime;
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
        $oldDateFormatted = Carbon::parse($this->oldDate)->format('l, F j, Y');
        $oldTimeFormatted = Carbon::parse($this->oldTime)->format('h:i A');
        
        $newDateFormatted = Carbon::parse($this->appointment->appointment_date)->format('l, F j, Y');
        $newTimeFormatted = Carbon::parse($this->appointment->appointment_time)->format('h:i A');
        
        return (new MailMessage)
            ->subject('Your Appointment Has Been Rescheduled')
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('Your appointment at ' . $this->laboratoryName . ' has been rescheduled.')
            ->line('Test: ' . $this->appointment->testType->name)
            ->line('Previous Date & Time: ' . $oldDateFormatted . ' at ' . $oldTimeFormatted)
            ->line('New Date & Time: ' . $newDateFormatted . ' at ' . $newTimeFormatted)
            ->action('View Appointment Details', url('/patient/appointments'))
            ->line('If this time doesn\'t work for you, please contact the laboratory to arrange a different time.')
            ->line('Thank you for choosing our services!');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $oldDateFormatted = Carbon::parse($this->oldDate)->format('F j, Y');
        $oldTimeFormatted = Carbon::parse($this->oldTime)->format('h:i A');
        
        $newDateFormatted = Carbon::parse($this->appointment->appointment_date)->format('F j, Y');
        $newTimeFormatted = Carbon::parse($this->appointment->appointment_time)->format('h:i A');
        
        return [
            'title' => 'Appointment rescheduled',
            'description' => "Your appointment at {$this->laboratoryName} has been rescheduled from {$oldDateFormatted} at {$oldTimeFormatted} to {$newDateFormatted} at {$newTimeFormatted}",
            'appointment_id' => $this->appointment->id,
            'laboratory_name' => $this->laboratoryName,
            'test_name' => $this->appointment->testType->name,
            'old_date' => $oldDateFormatted,
            'old_time' => $oldTimeFormatted,
            'new_date' => $newDateFormatted,
            'new_time' => $newTimeFormatted,
        ];
    }
} 