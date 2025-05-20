@component('emails.layouts.medical-layout')
    <h1>Payment Receipt</h1>
    
    <p>Dear {{ $user->name }},</p>
    
    <p>Thank you for your payment. This email serves as your official receipt for your medical test booking.</p>
    
    <div class="panel">
        <h2 style="margin-top: 0;">Invoice #{{ $invoiceNumber }}</h2>
        <div class="detail-row">
            <div class="detail-label">Date:</div>
            <div class="detail-value">{{ $paymentDate }}</div>
        </div>
    </div>
    
    <h2>Customer Information</h2>
    <div class="panel">
        <div class="detail-row">
            <div class="detail-label">Name:</div>
            <div class="detail-value">{{ $user->name }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Email:</div>
            <div class="detail-value">{{ $user->email }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Billing Email:</div>
            <div class="detail-value">{{ $payment->billing_email ?? $user->email }}</div>
        </div>
    </div>
    
    <h2>Appointment Details</h2>
    <div class="panel">
        <div class="detail-row">
            <div class="detail-label">Test:</div>
            <div class="detail-value">{{ $testType->name }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Laboratory:</div>
            <div class="detail-value">{{ $laboratory->name }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Date:</div>
            <div class="detail-value">{{ \Carbon\Carbon::parse($appointment->appointment_date)->format('F d, Y') }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Time:</div>
            <div class="detail-value">{{ $appointment->appointment_time }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Location:</div>
            <div class="detail-value">{{ $laboratory->address }}</div>
        </div>
    </div>
    
    <h2>Payment Summary</h2>
    <table>
        <thead>
            <tr>
                <th>Description</th>
                <th class="text-right">Price</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>{{ $testType->name }}</td>
                <td class="text-right">${{ number_format($payment->amount, 2) }}</td>
            </tr>
            <tr>
                <td class="text-bold">Total</td>
                <td class="text-right text-bold">${{ number_format($payment->amount, 2) }}</td>
            </tr>
        </tbody>
    </table>
    
    <div class="panel">
        <div class="detail-row">
            <div class="detail-label">Payment Status:</div>
            <div class="detail-value">{{ ucfirst($payment->status) }}</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Payment Method:</div>
            <div class="detail-value">Credit Card</div>
        </div>
        
        <div class="detail-row">
            <div class="detail-label">Transaction ID:</div>
            <div class="detail-value">{{ $payment->payment_id }}</div>
        </div>
    </div>
    
    <div class="text-center">
        <a href="{{ route('client.dashboard') }}" class="button">View Your Appointment</a>
    </div>
    
    <p>If you have any questions about your appointment or need to make changes, please contact us.</p>
    
    <p>Thanks,<br>
    {{ config('app.name') }}</p>
    
    <p class="small-text">This is an automated receipt. Please keep it for your records.</p>
@endcomponent
