<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TestWhatsAppMessage extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'whatsapp:test {phone : Phone number in E.164 format (e.g. +1234567890)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send a test message via WhatsApp API';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $phoneNumber = $this->argument('phone');
        
        if (!$this->isValidPhoneNumber($phoneNumber)) {
            $this->error('Invalid phone number format. Please use E.164 format (e.g. +1234567890)');
            return 1;
        }
        
        $this->info('Sending test message to ' . $phoneNumber);
        
        try {
            $response = $this->sendWhatsAppMessage($phoneNumber, 'This is a test message from MediTest Booking System');
            $this->info('Message sent successfully!');
            $this->info('Response: ' . json_encode($response, JSON_PRETTY_PRINT));
            return 0;
        } catch (\Exception $e) {
            $this->error('Failed to send message: ' . $e->getMessage());
            return 1;
        }
    }
    
    /**
     * Validate phone number format
     */
    private function isValidPhoneNumber($phoneNumber)
    {
        return preg_match('/^\+[1-9]\d{1,14}$/', $phoneNumber);
    }
    
    /**
     * Send WhatsApp message using Meta WhatsApp Cloud API
     */
    private function sendWhatsAppMessage($to, $message)
    {
        $metaApiToken = config('services.whatsapp.api_token');
        $metaPhoneNumberId = config('services.whatsapp.phone_number_id');
        
        if (empty($metaApiToken) || empty($metaPhoneNumberId)) {
            throw new \Exception('WhatsApp API credentials not configured. Please check your .env file.');
        }
        
        // Prepare the message structure as per WhatsApp Cloud API requirements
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
        
        // Send message using HTTP client
        $response = Http::withToken($metaApiToken)
            ->post("https://graph.facebook.com/v16.0/{$metaPhoneNumberId}/messages", $payload);
            
        if (!$response->successful()) {
            Log::error('WhatsApp API error: ' . $response->body());
            throw new \Exception('WhatsApp API error: ' . $response->json('error.message', 'Unknown error'));
        }
        
        return $response->json();
    }
}
