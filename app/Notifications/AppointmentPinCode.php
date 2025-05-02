<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;

class AppointmentPinCode extends Notification implements ShouldQueue
{
    use Queueable;

    protected $appointment;
    protected $paymentInfo;

    /**
     * Create a new notification instance.
     */
    public function __construct(Appointment $appointment, $paymentInfo = null)
    {
        $this->appointment = $appointment;
        $this->paymentInfo = $paymentInfo;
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
        
        $mail = (new MailMessage)
            ->subject('Your Medical Test Booking PIN Code')
            ->greeting('Hello, ' . $notifiable->name . '!')
            ->line('Thank you for booking a medical test with our service.')
            ->line('Below are your appointment details:')
            ->line('Test: ' . $testType->name)
            ->line('Laboratory: ' . $laboratory->name)
            ->line('Date: ' . $appointment->appointment_date->format('l, F j, Y'))
            ->line('Time: ' . substr($appointment->appointment_time, 0, 5))
            ->line('**Your PIN Code: ' . $appointment->pin_code . '**')
            ->line('Please keep this PIN code safe as you will need it to access your appointment details and payment information when you visit the laboratory.');
        
        if ($this->paymentInfo) {
            $mail->line('Payment Information:')
                ->line('Amount: $' . number_format($this->paymentInfo->amount, 2))
                ->line('Status: ' . ucfirst($this->paymentInfo->status))
                ->line('Payment Method: ' . ucfirst($this->paymentInfo->payment_method));
        }
        
        return $mail->action('View Appointment Details', url('/patient/appointments'))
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
            'title' => 'Appointment PIN Code',
            'message' => 'Your PIN code for appointment at ' . $appointment->laboratory->name . ' is ' . $appointment->pin_code,
            'type' => 'appointment_pin',
            'appointment_id' => $appointment->id,
            'laboratory_id' => $appointment->laboratory_id,
            'test_type_id' => $appointment->test_type_id,
        ];
    }
}
