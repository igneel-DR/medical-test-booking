<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
//use MongoDB\Laravel\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\DB;

class PatientResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'test_name',
        'lab_name',
        'patient_id',
        'collection_date',
        'report_date',
        'status',
        'doctor_name',
        'summary',
        'recommendations',
        'notes',
        'test_type_id',
        'appointment_id',
        'result',
        'report_url'
    ];

    protected $casts = [
        'collection_date' => 'datetime',
        'report_date' => 'datetime',
    ];

    // Relationship with User model (patient)
    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function parameters()
    {
        return $this->hasMany(TestParameter::class, 'test_result_id');
    }

    public function testType()
    {
        return $this->belongsTo(TestType::class);
    }

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }

    public function laboratory()
    {
        return $this->belongsTo(Laboratory::class);
    }
} 