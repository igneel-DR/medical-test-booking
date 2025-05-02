<?php

namespace App\Models;

use App\Events\MessageRead;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\BroadcastsEvents;
use Illuminate\Broadcasting\PrivateChannel;

class Message extends Model
{
    use HasFactory, BroadcastsEvents;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'sender_id',
        'recipient_id',
        'content',
        'read_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'read_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the user who sent the message.
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Get the user who received the message.
     */
    public function recipient()
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }

    /**
     * Scope a query to only include unread messages.
     *
     * @param  \Illuminate\Database\Eloquent\Builder  $query
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeUnread($query)
    {
        return $query->whereNull('read_at');
    }

    /**
     * Mark the message as read and broadcast an event.
     *
     * @return bool
     */
    public function markAsRead()
    {
        $updated = $this->update(['read_at' => now()]);
        
        if ($updated) {
            event(new MessageRead($this));
        }
        
        return $updated;
    }
    
    /**
     * Scope a query to get conversation between two users.
     *
     * @param  \Illuminate\Database\Eloquent\Builder  $query
     * @param  int  $userOne
     * @param  int  $userTwo
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeConversation($query, $userOne, $userTwo)
    {
        return $query->where(function($q) use ($userOne, $userTwo) {
            $q->where('sender_id', $userOne)
              ->where('recipient_id', $userTwo);
        })->orWhere(function($q) use ($userOne, $userTwo) {
            $q->where('sender_id', $userTwo)
              ->where('recipient_id', $userOne);
        })->orderBy('created_at', 'asc');
    }

    /**
     * Get the channels that model events should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel|\Illuminate\Database\Eloquent\Model>
     */
    public function broadcastOn(string $event): array
    {
        return [
            new PrivateChannel('chat.' . $this->sender_id),
            new PrivateChannel('chat.' . $this->recipient_id),
        ];
    }

    /**
     * The model event's broadcast name.
     */
    public function broadcastAs(string $event): string|null
    {
        return match ($event) {
            'updated' => 'message.updated',
            'created' => 'message.created',
            default => null,
        };
    }

    /**
     * Get the data to broadcast for the model.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(string $event): array
    {
        $data = [
            'id' => $this->id,
            'sender_id' => $this->sender_id,
            'recipient_id' => $this->recipient_id,
            'content' => $this->content,
            'created_at' => $this->created_at,
            'read_at' => $this->read_at,
        ];

        // Include sender information for new messages
        if ($event === 'created') {
            $data['sender'] = [
                'id' => $this->sender->id,
                'name' => $this->sender->name,
                'profile_photo' => $this->sender->profile_photo,
                'role' => $this->sender->role,
                'last_active_at' => $this->sender->last_active_at,
            ];
        }

        return $data;
    }
} 