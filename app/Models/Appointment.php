<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'test_type_id',
        'laboratory_id',
        'appointment_date',
        'appointment_time',
        'status',
        'notes',
        'pin_code'
    ];

    protected $casts = [
        'appointment_date' => 'date',
        'pin_code' => 'string',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function testType()
    {
        return $this->belongsTo(TestType::class);
    }

    public function laboratory()
    {
        return $this->belongsTo(Laboratory::class);
    }

    public function patientResult()
    {
        return $this->hasOne(PatientResult::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }
} 