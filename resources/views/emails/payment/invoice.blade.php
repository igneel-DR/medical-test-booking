<x-mail::message>
# Payment Receipt

Dear {{ $user->name }},

Thank you for your payment. This email serves as your official receipt for your medical test booking.

<x-mail::panel>
## Invoice #{{ $invoiceNumber }}
**Date:** {{ $paymentDate }}
</x-mail::panel>

## Customer Information
**Name:** {{ $user->name }}  
**Email:** {{ $user->email }}  
**Billing Email:** {{ $payment->billing_email ?? $user->email }}

## Appointment Details
**Test:** {{ $testType->name }}  
**Laboratory:** {{ $laboratory->name }}  
**Date:** {{ \Carbon\Carbon::parse($appointment->appointment_date)->format('F d, Y') }}  
**Time:** {{ $appointment->appointment_time }}  
**Location:** {{ $laboratory->address }}

<x-mail::table>
| Description | Price |
| ----------- | ------:|
| {{ $testType->name }} | ${{ number_format($payment->amount, 2) }} |
| **Total** | **${{ number_format($payment->amount, 2) }}** |
</x-mail::table>

<x-mail::panel>
**Payment Status:** {{ ucfirst($payment->status) }}  
**Payment Method:** Credit Card  
**Transaction ID:** {{ $payment->payment_id }}
</x-mail::panel>

<x-mail::button :url="route('client.dashboard')">
View Your Appointment
</x-mail::button>

If you have any questions about your appointment or need to make changes, please contact us.

Thanks,<br>
{{ config('app.name') }}

<small>This is an automated receipt. Please keep it for your records.</small>
</x-mail::message>
