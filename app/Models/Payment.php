<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'appointment_id',
        'amount',
        'payment_id',
        'status',
        'payment_method',
        'billing_name',
        'billing_email',
        'billing_country',
    ];

    /**
     * Get the appointment that this payment is for.
     */
    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }
    
    /**
     * Get the user that owns this payment through appointment.
     */
    public function user()
    {
        return $this->hasOneThrough(User::class, Appointment::class, 'id', 'id', 'appointment_id', 'user_id');
    }
} 