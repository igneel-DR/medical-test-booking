<?php

namespace App\Mail;

use App\Models\Payment;
use App\Models\Appointment;
use App\Models\User;
use App\Models\TestType;
use App\Models\Laboratory;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentInvoice extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public $payment;
    public $appointment;
    public $testType;
    public $laboratory;
    public $user;
    public $invoiceNumber;

    /**
     * Create a new message instance.
     */
    public function __construct(Payment $payment)
    {
        $this->payment = $payment;
        $this->appointment = $payment->appointment;
        $this->testType = TestType::findOrFail($this->appointment->test_type_id);
        $this->laboratory = Laboratory::findOrFail($this->appointment->laboratory_id);
        $this->user = User::findOrFail($this->appointment->user_id);
        
        // Generate a unique invoice number based on payment ID and timestamp
        $this->invoiceNumber = 'INV-' . strtoupper(substr(md5($payment->id), 0, 8)) . '-' . date('Ymd');
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Medical Test Payment Invoice #' . $this->invoiceNumber,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'emails.payment.invoice',
            with: [
                'payment' => $this->payment,
                'appointment' => $this->appointment,
                'testType' => $this->testType,
                'laboratory' => $this->laboratory,
                'user' => $this->user,
                'invoiceNumber' => $this->invoiceNumber,
                'paymentDate' => now()->format('F d, Y'),
                'dueDate' => now()->format('F d, Y'), // Since payment is already made
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
