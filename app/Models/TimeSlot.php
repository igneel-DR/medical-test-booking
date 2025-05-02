<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TimeSlot extends Model
{
    protected $fillable = [
        'day',
        'start_time',
        'end_time',
        'out_work'
    ];

    protected $casts = [
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'out_work' => 'boolean'
    ];

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function isAvailable($date)
    {
        if ($this->out_work) {
            return false;
        }

        // Check if the day matches
        $dayOfWeek = strtolower($date->format('l'));
        if ($dayOfWeek !== strtolower($this->day)) {
            return false;
        }

        return true;
    }
} 