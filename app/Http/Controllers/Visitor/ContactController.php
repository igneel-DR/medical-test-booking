<?php

namespace App\Http\Controllers\Visitor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Laboratory;
use App\Models\Assistant;
use App\Models\User;
use App\Notifications\ContactAssistantMessage;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Log;

class ContactController extends Controller
{
    /**
     * Send a message to a laboratory assistant
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function contactAssistant(Request $request)
    {
        // Validate the request
        $validated = $request->validate([
            'laboratory_id' => 'required|exists:laboratories,id',
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
        ]);

        try {
            // Find the laboratory
            $laboratory = Laboratory::findOrFail($validated['laboratory_id']);
            
            // Find assistants associated with this laboratory
            $assistants = Assistant::where('laboratory_id', $laboratory->id)
                ->where('status', 'active')
                ->with('user')
                ->get();
            
            if ($assistants->isEmpty()) {
                // If no assistants found, notify the lab owner instead
                $labOwner = User::find($laboratory->user_id);
                if ($labOwner) {
                    $labOwner->notify(new ContactAssistantMessage(
                        $validated['name'],
                        $validated['email'],
                        $validated['subject'],
                        $validated['message'],
                        $laboratory->name
                    ));
                } else {
                    return response()->json([
                        'message' => 'Could not find laboratory contact information'
                    ], 404);
                }
            } else {
                // Notify all active assistants
                foreach ($assistants as $assistant) {
                    if ($assistant->user) {
                        $assistant->user->notify(new ContactAssistantMessage(
                            $validated['name'],
                            $validated['email'],
                            $validated['subject'],
                            $validated['message'],
                            $laboratory->name
                        ));
                    }
                }
            }
            
        } catch (\Exception $e) {
            Log::error('Failed to send contact message: ' . $e->getMessage());
            
            return response()->json([
                'message' => 'Failed to send message. Please try again.'
            ], 500);
        }
    }
} 