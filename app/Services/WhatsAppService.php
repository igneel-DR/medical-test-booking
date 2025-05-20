<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Appointment;
use App\Models\User;
use App\Models\Payment;
use Illuminate\Support\Str;

class WhatsAppService
{
    protected $apiUrl;
    protected $token;
    protected $phoneNumberId;

    public function __construct()
    {
        $this->apiUrl = 'https://graph.facebook.com/v22.0';
        $this->token = config('services.whatsapp.api_token');
        $this->phoneNumberId = config('services.whatsapp.phone_number_id');
    }

    /**
     * Format phone number to international format (E.164)
     */
    public function formatPhoneNumber($phoneNumber)
    {
        // Remove any non-numeric characters
        $cleaned = preg_replace('/[^0-9]/', '', $phoneNumber);
        
        // Add country code if it doesn't exist (assuming Morocco +212 as default)
        if (strlen($cleaned) == 9) {
            return '+212' . $cleaned;
        }
        
        // If already has country code but missing +, add it
        if (substr($cleaned, 0, 1) != '+') {
            return '+' . $cleaned;
        }
        
        return $phoneNumber;
    }

    /**
     * Send a template message via WhatsApp
     */
    public function sendTemplateMessage($to, $templateName, $language = 'en', $components = null)
    {
        try {            
            $payload = [
                'messaging_product' => 'whatsapp',
                //'recipient_type' => 'individual',
                'to' => $to,
                'type' => 'template',
                'template' => [
                    'name' => $templateName,
                    'language' => [
                        'code' => $language
                    ]
                ]
            ];
            
            // Add components if provided (for template parameters)
            if ($components) {
                $payload['template']['components'] = $components;
            }
            
            $response = Http::withToken($this->token)
                ->post("{$this->apiUrl}/{$this->phoneNumberId}/messages", $payload);
                
            if (!$response->successful()) {
                Log::error('WhatsApp API error', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                return [
                    'success' => false,
                    'message' => 'Failed to send WhatsApp message',
                    'error' => $response->json('error.message', 'Unknown error')
                ];
            }
            
            return [
                'success' => true,
                'message' => 'WhatsApp message sent successfully',
                'data' => $response->json()
            ];
            
        } catch (\Exception $e) {
            Log::error('WhatsApp message exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'Exception sending WhatsApp message',
                'error' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Send a text message via WhatsApp
     */
    public function sendTextMessage($to, $message)
    {
        try {
            $payload = [
                'messaging_product' => 'whatsapp',
                'recipient_type' => 'individual',
                'to' => $to,
                'type' => 'text',
                'text' => [
                    'preview_url' => false,
                    'body' => $message
                ]
            ];
            
            $response = Http::withToken($this->token)
                ->post("{$this->apiUrl}/{$this->phoneNumberId}/messages", $payload);
                
            if (!$response->successful()) {
                Log::error('WhatsApp API error', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                return [
                    'success' => false,
                    'message' => 'Failed to send WhatsApp message',
                    'error' => $response->json('error.message', 'Unknown error')
                ];
            }
            
            return [
                'success' => true,
                'message' => 'WhatsApp message sent successfully',
                'data' => $response->json()
            ];
            
        } catch (\Exception $e) {
            Log::error('WhatsApp message exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'message' => 'Exception sending WhatsApp message',
                'error' => $e->getMessage()
            ];
        }
    }
    
    /**
     * Send booking confirmation to client
     */
    public function sendBookingConfirmation(Appointment $appointment)
    {
        if (!$appointment->user || !$appointment->user->phone_number) {
            return [
                'success' => false, 
                'message' => 'User has no phone number'
            ];
        }
        
        // Format date and time for the message
        $date = $appointment->appointment_date->format('d/m/Y');
        $time = $appointment->appointment_time;
        $labName = $appointment->laboratory->name ?? 'our laboratory';
        $testName = $appointment->testType->name ?? 'your test';
        
        // Use the booking_confirmation template
        $components = [
            [
                'type' => 'body',
                'parameters' => [
                    ['type' => 'text', 'text' => $appointment->user->name],
                    ['type' => 'text', 'text' => $testName],
                    ['type' => 'text', 'text' => $labName],
                    ['type' => 'text', 'text' => $date],
                    ['type' => 'text', 'text' => $time],
                    ['type' => 'text', 'text' => $appointment->pin_code ?? '']
                ]
            ]
        ];
        
        return $this->sendTemplateMessage(
            $appointment->user->phone_number,
            'booking_pin',
            'en',
            $components
        );
    }
    
    /**
     * Send invoice to client
     */
    public function sendInvoice(Payment $payment)
    {
        $user = $payment->user ?? $payment->appointment->user ?? null;
        
        if (!$user || !$user->phone_number) {
            return [
                'success' => false, 
                'message' => 'User has no phone number'
            ];
        }
        
        // Use booking_pin template instead of invoice_notification since it exists
        $appointmentInfo = $payment->appointment;
        if (!$appointmentInfo) {
            return [
                'success' => false, 
                'message' => 'No appointment found for this payment'
            ];
        }
        
        $components = [
            [
                'type' => 'body',
                'parameters' => [
                    ['type' => 'text', 'text' => $user->name],
                    ['type' => 'text', 'text' => $payment->id],
                    ['type' => 'text', 'text' => number_format($payment->amount, 2)],
                ]
            ],
            [
                'type' => 'button',
                'sub_type' => 'url',
                'index' => 0,
                'parameters' => [
                    ['type' => 'text', 'text' => (string) $payment->id]
                ]
            ]
        ];
        
        $invoice_template = env('APP_ENV') === 'production' ? 'meditest_invoice_prod' : 'meditest_invoice';
        
        return $this->sendTemplateMessage(
            $user->phone_number,
            $invoice_template,
            'en',
            $components
        );
    }
    
    /**
     * Send appointment reminder to client
     */
    public function sendAppointmentReminder(Appointment $appointment)
    {
        if (!$appointment->user || !$appointment->user->phone_number) {
            return [
                'success' => false, 
                'message' => 'User has no phone number'
            ];
        }
        
        // Format phone number properly
        $phoneNumber = $appointment->user->phone_number;
        $date = $appointment->appointment_date->format('d/m/Y');
        $time = $appointment->appointment_time;
        $labName = $appointment->laboratory->name ?? 'our laboratory';
        $testName = $appointment->testType->name ?? 'your medical test';
        
        // Add more details to the template parameters
        $components = [
            [
                'type' => 'body',
                'parameters' => [
                    ['type' => 'text', 'text' => $appointment->user->name],
                    ['type' => 'text', 'text' => $labName], 
                    ['type' => 'text', 'text' => $testName],
                    ['type' => 'text', 'text' => $date],
                    ['type' => 'text', 'text' => $time],
                    ['type' => 'text', 'text' => $appointment->pin_code ?? '(No PIN required)']
                ]
            ]
        ];
        
        // Use proper formatted phone number and the enhanced reminder template
        return $this->sendTemplateMessage(
            $phoneNumber,
            'appointment_reminder',
            'en',
            $components
        );
    }

    /**
     * Check if a phone number exists on WhatsApp
     * 
     * @param string $phoneNumber
     * @return array
     */
    public function checkNumberExists($phoneNumber)
    {
        try {
            $formattedNumber = $this->formatPhoneNumber($phoneNumber);
            
            // Use the contacts endpoint to check if the phone number exists
            $response = Http::withToken($this->token)
                ->post("{$this->apiUrl}/{$this->phoneNumberId}/messages", [
                    'messaging_product' => 'whatsapp',
                    'contacts' => [
                        [
                            'input' => $formattedNumber,
                            'wa_id' => $formattedNumber
                        ]
                    ]
                ]);
                
            $data = $response->json();
            
            // Check for contacts in the response
            if (isset($data['contacts']) && count($data['contacts']) > 0) {
                $contact = $data['contacts'][0];
                return [
                    'success' => true,
                    'exists' => true,
                    'wa_id' => $contact['wa_id'] ?? null,
                ];
            }
            
            return [
                'success' => true,
                'exists' => false,
                'message' => 'Phone number not found on WhatsApp'
            ];
            
        } catch (\Exception $e) {
            Log::error('WhatsApp number check exception', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return [
                'success' => false,
                'exists' => false,
                'message' => 'Exception checking WhatsApp number',
                'error' => $e->getMessage()
            ];
        }
    }
    /**
     * Send test result notification with PDF to patient
     */
    public function sendTestResult($patientResult, $pdfUrl)
    {
        $user = $patientResult->patient;
        
        if (!$user || !$user->phone_number) {
            return [
                'success' => false, 
                'message' => 'User has no phone number'
            ];
        }
        
        // Then send the PDF document
        $filename = sprintf(
            '%s_Result_%s.pdf', 
            Str::slug($patientResult->test_name),
            $patientResult->report_date->format('Y-m-d')
        );

        // First, send a template message to notify about result availability
        $components = [
            [
                'type' => 'header',
                'parameters' => [
                    ['type' => 'document', 'document' => ['link' => $pdfUrl, 'filename' => $filename]]
                ]
            ],
            [
                'type' => 'body',
                'parameters' => [
                    ['type' => 'text', 'text' => $user->name],
                    ['type' => 'text', 'text' => $patientResult->test_name],
                    ['type' => 'text', 'text' => $patientResult->lab_name],
                    ['type' => 'text', 'text' => $patientResult->report_date->format('d/m/Y')],
                    ['type' => 'text', 'text' => $patientResult->report_date->format('H:i')]                ]
            ]
        ];
                
        return $this->sendTemplateMessage(
            $user->phone_number,
            'meditest_result',
            'en',
            $components
        );
    }
} 