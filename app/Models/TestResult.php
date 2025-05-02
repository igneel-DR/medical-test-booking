<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TestResult extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'user_id',
        'appointment_id',
        'test_type_id',
        'result_summary',
        'result_details',
        'result_status',
        'verified_by',
        'verified_at',
    ];
    
    protected $casts = [
        'result_details' => 'array',
        'verified_at' => 'datetime',
    ];
    
    /**
     * Get the user that owns the test result
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    
    /**
     * Get the appointment related to this test result
     */
    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }
    
    /**
     * Get the test type for this result
     */
    public function testType()
    {
        return $this->belongsTo(TestType::class);
    }
    
    /**
     * Get the user who verified the test result
     */
    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
} 