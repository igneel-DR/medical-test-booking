<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice #{{ $invoiceNumber }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            color: #333;
            line-height: 1.4;
        }
        .container {
            width: 100%;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            font-size: 24px;
            margin-bottom: 5px;
        }
        .invoice-info {
            background-color: #f7f7f7;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .section {
            margin-bottom: 20px;
        }
        .section h2 {
            font-size: 18px;
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        table th, table td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        table th {
            background-color: #f2f2f2;
        }
        .text-right {
            text-align: right;
        }
        .footer {
            margin-top: 30px;
            font-size: 12px;
            text-align: center;
            color: #777;
        }
        .total-row {
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Invoice</h1>
            <p>{{ config('app.name') }}</p>
        </div>
        
        <div class="invoice-info">
            <h2>Invoice #{{ $invoiceNumber }}</h2>
            <p><strong>Date:</strong> {{ $paymentDate }}</p>
        </div>
        
        <div class="section">
            <h2>Customer Information</h2>
            <p><strong>Name:</strong> {{ $user->name }}</p>
            <p><strong>Email:</strong> {{ $user->email }}</p>
            <p><strong>Billing Email:</strong> {{ $payment->billing_email ?? $user->email }}</p>
        </div>
        
        <div class="section">
            <h2>Appointment Details</h2>
            <p><strong>Test:</strong> {{ $testType->name }}</p>
            <p><strong>Laboratory:</strong> {{ $laboratory->name }}</p>
            <p><strong>Date:</strong> {{ \Carbon\Carbon::parse($appointment->appointment_date)->format('F d, Y') }}</p>
            <p><strong>Time:</strong> {{ $appointment->appointment_time }}</p>
            <p><strong>Location:</strong> {{ $laboratory->address }}</p>
        </div>
        
        <div class="section">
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
                    <tr class="total-row">
                        <td>Total</td>
                        <td class="text-right">${{ number_format($payment->amount, 2) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <div class="section">
            <h2>Payment Information</h2>
            <p><strong>Payment Status:</strong> {{ ucfirst($payment->status) }}</p>
            <p><strong>Payment Method:</strong> Credit Card</p>
            <p><strong>Transaction ID:</strong> {{ $payment->payment_id }}</p>
        </div>
        
        <div class="footer">
            <p>This is an official invoice. Please keep it for your records.</p>
            <p>Thank you for choosing {{ config('app.name') }}!</p>
        </div>
    </div>
</body>
</html> 