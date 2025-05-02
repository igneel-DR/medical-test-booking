<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\TestType;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Notifications\Notifiable;
use Stripe\Stripe;
use Stripe\Checkout\Session;
use Stripe\PaymentIntent;
use Stripe\Exception\ApiErrorException;
use App\Mail\PaymentInvoice;
use Illuminate\Support\Facades\Mail;
use App\Services\WhatsAppService;

class PaymentController extends Controller
{
    public function createCheckoutSession(Request $request)
    {
        try {
            // Validate request
            $validated = $request->validate([
                'test_type_id' => 'required|exists:test_types,id',
                'laboratory_id' => 'required|exists:laboratories,id',
                'appointment_date' => 'required|date',
                'appointment_time' => 'required|date_format:H:i',
            ]);
            
            // Get test details
            $testType = TestType::findOrFail($validated['test_type_id']);
            
            // Store appointment details in session for later use
            $request->session()->put('appointment_data', $validated);
            
            // Set Stripe API key
            Stripe::setApiKey(config('services.stripe.secret'));
            
            // Create Stripe Checkout session
            $checkout_session = Session::create([
                'payment_method_types' => ['card'],
                'line_items' => [
                    [
                        'price_data' => [
                            'currency' => 'usd',
                            'product_data' => [
                                'name' => $testType->name,
                                'description' => $testType->description,
                            ],
                            'unit_amount' => $testType->price * 100, // Convert to cents
                        ],
                        'quantity' => 1,
                    ]
                ],
                'mode' => 'payment',
                'success_url' => route('payment.success') . '?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => route('payment.cancel'),
            ]);
            
            return response()->json(['id' => $checkout_session->id]);
            
        } catch (ApiErrorException $e) {
            Log::error('Stripe error: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 500);
        } catch (\Exception $e) {
            Log::error('Payment error: ' . $e->getMessage());
            return response()->json(['error' => 'An error occurred while processing your payment'], 500);
        }
    }
    
    public function success(Request $request)
    {
        try {
            // Verify the payment was successful
            $sessionId = $request->get('session_id');
            Stripe::setApiKey(config('services.stripe.secret'));
            $session = Session::retrieve($sessionId);
            
            if ($session->payment_status !== 'paid') {
                return redirect()->route('payment.cancel');
            }
            
            // Retrieve appointment data from session
            $appointmentData = $request->session()->get('appointment_data');
            
            if (!$appointmentData) {
                return redirect()->route('client.dashboard')
                    ->with('error', 'Appointment data not found');
            }
            
            // Generate a random 6-digit PIN code
            $pinCode = mt_rand(100000, 999999);
            
            // Ensure PIN is unique
            while (Appointment::where('pin_code', $pinCode)->exists()) {
                $pinCode = mt_rand(100000, 999999);
            }
            
            // Create the appointment
            $appointment = new Appointment($appointmentData);
            $appointment->user_id = Auth::user()->id;
            $appointment->status = 'confirmed'; // Confirm immediately since payment is done
            $appointment->pin_code = $pinCode;
            $appointment->save();
            
            // Record the payment
            $payment = new Payment();
            $payment->appointment_id = $appointment->id;
            $payment->amount = $session->amount_total / 100; // Convert from cents
            $payment->payment_id = $session->id;
            $payment->status = 'completed';
            $payment->save();
            
            // Load the relations for the notification
            $appointment->load(['testType', 'laboratory']);
            
            // Send PIN code notification to the user
            try {
                $user = Auth::user();
                Mail::to($user->email)->send(new \App\Mail\AppointmentPinCodeMail($appointment, $payment));
            } catch (\Exception $emailEx) {
                Log::error('Failed to send PIN code email: ' . $emailEx->getMessage());
                // Continue processing even if email fails
            }
            
            // Send WhatsApp invoice notification
            if ($payment->user && $payment->user->phone_number) {
                try {
                    $whatsappService = new WhatsAppService();
                    $whatsappService->sendInvoice($payment);
                } catch (\Exception $e) {
                    Log::error('WhatsApp invoice notification failed: ' . $e->getMessage());
                }
            }
            
            // Clear session data
            $request->session()->forget('appointment_data');
            
            return redirect()->route('client.dashboard')
                ->with('success', 'Your appointment has been booked and confirmed! Check your email for the PIN code.');
                
        } catch (\Exception $e) {
            Log::error('Payment success error: ' . $e->getMessage());
            return redirect()->route('client.dashboard')
                ->with('error', 'There was an issue processing your payment');
        }
    }
    
    public function cancel()
    {
        return redirect()->route('client.dashboard')
            ->with('warning', 'Your payment was cancelled and no appointment was created');
    }

    public function createPaymentIntent(Request $request)
    {
        try {
            // Log the incoming request
            Log::info('Payment intent request received', [
                'user_id' => Auth::id(),
                'request_data' => $request->all()
            ]);
            
            // Validate request
            $validated = $request->validate([
                'test_type_id' => 'required|exists:test_types,id',
                'laboratory_id' => 'required|exists:laboratories,id',
                'appointment_date' => 'required|date',
                'appointment_time' => 'required|date_format:H:i',
            ]);
            
            // Get test details
            $testType = TestType::findOrFail($validated['test_type_id']);
            
            // Store appointment data in session for later use
            $request->session()->put('appointment_data', $validated);
            
            Log::info('Appointment data stored in session', [
                'user_id' => Auth::id(),
                'appointment_data' => $validated,
                'session_id' => $request->session()->getId()
            ]);
            
            // Set Stripe API key
            Stripe::setApiKey(config('services.stripe.secret'));
            
            // Create a PaymentIntent
            $paymentIntent = PaymentIntent::create([
                'amount' => $testType->price * 100, // Convert to cents
                'currency' => 'usd',
                'metadata' => [
                    'test_type_id' => $validated['test_type_id'],
                    'laboratory_id' => $validated['laboratory_id'],
                    'appointment_date' => $validated['appointment_date'],
                    'appointment_time' => $validated['appointment_time'],
                    'test_name' => $testType->name,
                ],
                'description' => "Payment for {$testType->name} test",
            ]);
            
            Log::info('Payment intent created successfully', [
                'user_id' => Auth::id(),
                'payment_intent_id' => $paymentIntent->id,
                'client_secret' => substr($paymentIntent->client_secret, 0, 10) . '...',
                'amount' => $testType->price
            ]);
            
            return response()->json([
                'clientSecret' => $paymentIntent->client_secret,
                'testName' => $testType->name,
                'price' => $testType->price,
            ]);
            
        } catch (ApiErrorException $e) {
            Log::error('Stripe error: ' . $e->getMessage(), [
                'user_id' => Auth::id(),
                'request_data' => $request->all(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['error' => $e->getMessage()], 500);
        } catch (\Exception $e) {
            Log::error('Payment error: ' . $e->getMessage(), [
                'user_id' => Auth::id(),
                'request_data' => $request->all(),
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['error' => 'An error occurred while processing your payment'], 500);
        }
    }
    
    public function handlePaymentSuccess(Request $request)
    {
        try {
            // Get payment intent ID from the request
            $validated = $request->validate([
                'payment_intent_id' => 'required|string',
                'email' => 'nullable|email',
                'name' => 'nullable|string',
                'country' => 'nullable|string|max:2',
            ]);

            $paymentIntentId = $validated['payment_intent_id'];
            
            // Verify the payment was successful
            Stripe::setApiKey(config('services.stripe.secret'));
            $paymentIntent = PaymentIntent::retrieve($paymentIntentId);
            
            if ($paymentIntent->status !== 'succeeded') {
                Log::error('Payment not successful', ['payment_intent_id' => $paymentIntentId, 'status' => $paymentIntent->status]);
                return response()->json([
                    'success' => false,
                    'message' => 'Payment not successful'
                ], 400);
            }
            
            // Instead of creating an appointment here, we'll just store payment information
            // for future reference. The appointment will be created by the frontend.
            $appointmentData = $request->session()->get('appointment_data');
            
            if (!$appointmentData) {
                Log::error('Appointment data not found in session', ['payment_intent_id' => $paymentIntentId]);
                return response()->json([
                    'success' => false,
                    'message' => 'Appointment data not found'
                ], 400);
            }
            
            // Generate a random 6-digit PIN code
            $pinCode = mt_rand(100000, 999999);
            
            // Ensure PIN is unique
            while (Appointment::where('pin_code', $pinCode)->exists()) {
                $pinCode = mt_rand(100000, 999999);
            }
            
            // Create the appointment
            $appointment = new Appointment($appointmentData);
            $appointment->user_id = Auth::user()->id;
            $appointment->status = 'pending'; // Confirm immediately since payment is done
            $appointment->pin_code = $pinCode;
            $appointment->save();
            
            // Record the payment
            $payment = new Payment();
            $payment->appointment_id = $appointment->id;
            $payment->amount = $paymentIntent->amount / 100; // Convert from cents
            $payment->payment_id = $paymentIntentId;
            $payment->status = 'completed';
            $payment->save();
            
            // Send invoice email
            try {
                $userEmail = !empty($validated['email']) ? $validated['email'] : Auth::user()->email;
                Log::info('Sending payment invoice email', [
                    'user_id' => Auth::id(),
                    'email' => $userEmail,
                    'payment_id' => $payment->id
                ]);
                
                Mail::to($userEmail)->send(new PaymentInvoice($payment));
                
                Log::info('Payment invoice email sent successfully');
            } catch (\Exception $emailEx) {
                Log::error('Failed to send payment invoice email: ' . $emailEx->getMessage(), [
                    'user_id' => Auth::id(),
                    'email' => $userEmail ?? Auth::user()->email,
                    'payment_id' => $payment->id,
                    'trace' => $emailEx->getTraceAsString()
                ]);
                // Continue processing even if email fails
            }
            
            // Send PIN code notification to the user
            try {
                $appointment->load(['testType', 'laboratory']);
                $user = Auth::user();
                Mail::to($user->email)->send(new \App\Mail\AppointmentPinCodeMail($appointment, $payment));
            } catch (\Exception $emailEx) {
                Log::error('Failed to send PIN code email: ' . $emailEx->getMessage());
                // Continue processing even if email fails
            }
            
            // Send WhatsApp invoice notification
            if ($payment->user && $payment->user->phone_number) {
                try {
                    $whatsappService = new WhatsAppService();
                    $whatsappService->sendInvoice($payment);
                } catch (\Exception $e) {
                    Log::error('WhatsApp invoice notification failed: ' . $e->getMessage());
                }
            }
            
            Log::info('Payment verified successfully', [
                'payment_intent_id' => $paymentIntentId,
                'appointment_data' => $appointmentData,
                'appointment_id' => $appointment->id,
                'payment_id' => $payment->id
            ]);
            
            // Return payment verification success
            return response()->json([
                'success' => true,
                'message' => 'Payment was successful! Your appointment has been booked.',
                'payment_intent_id' => $paymentIntentId,
                'payment_verified' => true,
                'appointment_id' => $appointment->id,
                'amount' => $paymentIntent->amount / 100, // Convert from cents
                'email' => !empty($validated['email']) ? $validated['email'] : Auth::user()->email
            ]);
                
        } catch (\Exception $e) {
            Log::error('Payment verification error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'request' => $request->all()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'There was an issue verifying your payment',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate and download invoice PDF
     */
    public function downloadInvoice($paymentId)
    {
        try {
            // Find the payment
            $payment = Payment::with(['appointment.testType', 'appointment.laboratory', 'appointment.user'])
                ->findOrFail($paymentId);
                
            // Check if user is authorized to access this invoice
            if (Auth::id() !== $payment->appointment->user_id && Auth::user()->role !== 'admin') {
                return response()->json(['error' => 'Unauthorized'], 403);
            }
            
            // Generate unique invoice number
            $invoiceNumber = 'INV-' . strtoupper(substr(md5($payment->id), 0, 8)) . '-' . date('Ymd');
            
            // Get the PDF data (using the same data structure as the email)
            $data = [
                'payment' => $payment,
                'appointment' => $payment->appointment,
                'testType' => $payment->appointment->testType,
                'laboratory' => $payment->appointment->laboratory,
                'user' => $payment->appointment->user,
                'invoiceNumber' => $invoiceNumber,
                'paymentDate' => $payment->created_at->format('F d, Y'),
                'dueDate' => $payment->created_at->format('F d, Y'),
            ];
            
            // Generate PDF using Dompdf directly
            $html = view('pdfs.invoice', $data)->render();
            $dompdf = new \Dompdf\Dompdf();
            $dompdf->loadHtml($html);
            $dompdf->setPaper('A4', 'portrait');
            $dompdf->render();
            
            // Return the PDF as download
            return response()->streamDownload(
                fn() => print($dompdf->output()),
                "invoice-{$invoiceNumber}.pdf",
                ['Content-Type' => 'application/pdf']
            );
            
        } catch (\Exception $e) {
            Log::error('Failed to generate invoice PDF: ' . $e->getMessage(), [
                'payment_id' => $paymentId,
                'user_id' => Auth::id(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json(['error' => 'Failed to generate invoice'], 500);
        }
    }
} 