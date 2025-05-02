@component('mail::message')
# Your Medical Test Booking PIN Code

Hello {{ $appointment->user->name }},

Thank you for booking a medical test with our service.

## Appointment Details

**Test**: {{ $appointment->testType->name }}

**Laboratory**: {{ $appointment->laboratory->name }}

**Date**: {{ \Carbon\Carbon::parse($appointment->appointment_date)->format('l, F j, Y') }}

**Time**: {{ substr($appointment->appointment_time, 0, 5) }}

## Your PIN Code

**{{ $appointment->pin_code }}**

Please keep this PIN code safe as you will need it to access your appointment details and payment information when you visit the laboratory.

@if($payment)
## Payment Information

**Amount**: ${{ number_format($payment->amount, 2) }}

**Status**: {{ ucfirst($payment->status) }}

**Payment Method**: {{ ucfirst($payment->payment_method ?? 'N/A') }}
@endif

@component('mail::button', ['url' => route('client.appointments')])
View Appointment Details
@endcomponent

Thank you for choosing our service!

Regards,<br>
{{ config('app.name') }}
@endcomponent 