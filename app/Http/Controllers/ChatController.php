<?php

namespace App\Http\Controllers;

use App\Events\MessageSent;
use App\Events\MessageRead;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class ChatController extends Controller
{
    /**
     * Show the chat interface.
     */
    public function index()
    {
        $user = Auth::user();
        
        // Get list of users with whom the current user has had conversations
        $conversations = $this->getUserConversations($user->id);
        
        return Inertia::render('Chat/Index', [
            'conversations' => $conversations,
        ]);
    }
    
    /**
     * Show a specific conversation.
     */
    public function show(User $recipient)
    {
        $user = Auth::user();
        
        // Get conversation between current user and recipient
        $messages = Message::conversation($user->id, $recipient->id)
            ->with(['sender'])
            ->get();
        
        // Mark all unread messages as read
        foreach ($messages as $message) {
            if ($message->recipient_id === $user->id && !$message->read_at) {
                $message->markAsRead();
            }
        }
        
        // Get list of users with whom the current user has had conversations
        $conversations = $this->getUserConversations($user->id);
        
        return Inertia::render('Chat/Show', [
            'recipient' => $recipient,
            'messages' => $messages,
            'conversations' => $conversations,
        ]);
    }
    
    /**
     * Send a message.
     */
    public function sendMessage(Request $request)
    {
        $validated = $request->validate([
            'recipient_id' => 'required|exists:users,id',
            'content' => 'required|string|max:1000',
        ]);
        
        $user = Auth::user();
        
        $message = Message::create([
            'sender_id' => $user->id,
            'recipient_id' => $validated['recipient_id'],
            'content' => $validated['content'],
        ]);
        
        // Log message info before broadcasting
        Log::info('Broadcasting message', [
            'message_id' => $message->id,
            'sender_id' => $user->id,
            'recipient_id' => $validated['recipient_id'],
            'channel' => 'chat.' . $validated['recipient_id'],
            'event' => 'message.sent'
        ]);
        
        // Broadcast the message to the recipient
        event(new MessageSent($message, $user));
        
        return response()->json($message);
    }
    
    /**
     * Mark messages as read.
     */
    public function markAsRead(Request $request)
    {
        $validated = $request->validate([
            'message_ids' => 'required|array',
            'message_ids.*' => 'exists:messages,id',
        ]);
        
        $user = Auth::user();
        
        $messages = Message::whereIn('id', $validated['message_ids'])
            ->where('recipient_id', $user->id)
            ->whereNull('read_at')
            ->get();
        
        foreach ($messages as $message) {
            // Log read status before broadcasting
            Log::info('Marking message as read', [
                'message_id' => $message->id,
                'recipient_id' => $user->id,
                'sender_id' => $message->sender_id,
                'channel' => 'chat.' . $message->sender_id,
                'event' => 'message.read'
            ]);
            
            $message->markAsRead();
        }
        
        return response()->json(['success' => true]);
    }
    
    /**
     * Get unread message count.
     */
    public function getUnreadCount()
    {
        $user = Auth::user();
        
        $count = Message::where('recipient_id', $user->id)
            ->whereNull('read_at')
            ->count();
        
        return response()->json(['count' => $count]);
    }
    
    /**
     * Get conversations for chat notification dropdown.
     */
    public function getConversations()
    {
        $user = Auth::user();
        
        $conversations = $this->getUserConversations($user->id);
        
        return response()->json(['conversations' => $conversations]);
    }
    
    /**
     * Get users with whom the current user has had conversations.
     */
    private function getUserConversations($userId)
    {
        // Get users who have sent messages to the current user
        $senderIds = Message::where('recipient_id', $userId)
            ->select('sender_id')
            ->distinct()
            ->pluck('sender_id');
        
        // Get users to whom the current user has sent messages
        $recipientIds = Message::where('sender_id', $userId)
            ->select('recipient_id')
            ->distinct()
            ->pluck('recipient_id');
        
        // Combine and get unique user IDs
        $userIds = $senderIds->merge($recipientIds)->unique();
        
        // Get user details and last message for each conversation
        $conversations = [];
        
        foreach ($userIds as $otherUserId) {
            $user = User::find($otherUserId);
            
            // Skip if user not found (shouldn't happen, but just in case)
            if (!$user) continue;
            
            // Get the latest message between these users
            $lastMessage = Message::conversation($userId, $otherUserId)
                ->latest()
                ->first();
            
            // Count unread messages from this user
            $unreadCount = Message::where('sender_id', $otherUserId)
                ->where('recipient_id', $userId)
                ->whereNull('read_at')
                ->count();
            
            $conversations[] = [
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'profile_photo' => $user->profile_photo,
                    'role' => $user->role,
                    'last_active_at' => $user->last_active_at,
                ],
                'last_message' => $lastMessage,
                'unread_count' => $unreadCount,
            ];
        }
        
        // Sort conversations by last message time (most recent first)
        usort($conversations, function ($a, $b) {
            $timeA = $a['last_message'] ? $a['last_message']->created_at->timestamp : 0;
            $timeB = $b['last_message'] ? $b['last_message']->created_at->timestamp : 0;
            return $timeB <=> $timeA;
        });
        
        return $conversations;
    }
    
    /**
     * Debug method to test Pusher/Echo functionality.
     * Only available in development environment.
     */
    public function debug()
    {
        if (!app()->environment('local')) {
            return response()->json(['error' => 'Debug endpoint not available in production'], 403);
        }
        
        $user = Auth::user();
        
        // Create a test message
        $message = new Message([
            'sender_id' => $user->id,
            'recipient_id' => $user->id, // Send to self for testing
            'content' => 'Test message: ' . now()->format('Y-m-d H:i:s.u'),
            'created_at' => now(),
        ]);
        
        // Log the test
        Log::info('DEBUG: Testing broadcast event', [
            'user_id' => $user->id,
            'channel' => 'chat.' . $user->id,
            'event' => 'message.sent',
            'timestamp' => now()->format('Y-m-d H:i:s.u'),
        ]);
        
        // Broadcast the test message
        event(new MessageSent($message, $user));
        
        return response()->json([
            'success' => true,
            'message' => 'Test broadcast sent to channel: chat.' . $user->id,
            'user' => $user->id,
            'timestamp' => now()->format('Y-m-d H:i:s.u'),
        ]);
    }
} 