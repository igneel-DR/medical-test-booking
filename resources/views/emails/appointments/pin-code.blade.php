@component('emails.layouts.medical-layout')
    <h1>Your Medical Test Booking PIN Code</h1>
    
    <p>Hello {{ $appointment->user->name }},</p>
    
    <p>Thank you for booking a medical test with our service.</p>
    
    <h2>Appointment Details</h2>
    
    <div class="panel">
        <div class="detail-row">
            <div class="detail-label">Test:</div>
            <div class="detail-value">{{ $appointment->testType->name }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Laboratory:</div>
            <div class="detail-value">{{ $appointment->laboratory->name }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Date:</div>
            <div class="detail-value">{{ \Carbon\Carbon::parse($appointment->appointment_date)->format('l, F j, Y') }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Time:</div>
            <div class="detail-value">{{ substr($appointment->appointment_time, 0, 5) }}</div>
        </div>
    </div>
    
    <h2>Your PIN Code</h2>
    
    <div class="pin-code">{{ $appointment->pin_code }}</div>
    
    <p>Please keep this PIN code safe as you will need it to access your appointment details and payment information when you visit the laboratory.</p>
    
    @if($payment)
    <h2>Payment Information</h2>
    
    <div class="panel">
        <div class="detail-row">
            <div class="detail-label">Amount:</div>
            <div class="detail-value">${{ number_format($payment->amount, 2) }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Status:</div>
            <div class="detail-value">{{ ucfirst($payment->status) }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Payment Method:</div>
            <div class="detail-value">{{ ucfirst($payment->payment_method ?? 'N/A') }}</div>
        </div>
    </div>
    @endif
    
    <div class="text-center">
        <a href="{{ route('client.appointments') }}" class="button">View Appointment Details</a>
    </div>
    
    <p>Thank you for choosing our service!</p>
    
    <p>Regards,<br>
    {{ config('app.name') }}</p>
@endcomponent