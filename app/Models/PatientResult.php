<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
//use MongoDB\Laravel\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Carbon\Carbon;
use Illuminate\Support\Facades\URL;

class PatientResult extends Model
{
    use HasFactory;

    protected $table = 'patient_results';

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
        'report_url',
        'processing_status',
        'pdf_path'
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

    /**
     * Get the shared results for this test result.
     */
    public function sharedResults()
    {
        return $this->hasMany(SharedResult::class, 'result_id');
    }

    /**
     * Generate a secure, temporary URL for accessing the PDF result file
     * 
     * @param int $expirationMinutes Minutes until the URL expires (default: 60)
     * @return string|null The signed URL or null if no PDF exists
     */
    public function getSecurePdfUrl($expirationMinutes = 60)
    {
        if (empty($this->pdf_path)) {
            return null;
        }
        
        // Create a signed URL with expiration using the desired format
        return URL::temporarySignedRoute(
            'results.download.secure',
            now()->addMinutes($expirationMinutes),
            ['resultId' => $this->id]
        );
    }

    /**
     * Generate a PDF file name for this test result
     * 
     * @return string The PDF file name
     */
    public function generatePdfFilename()
    {
        return sprintf(
            'result_%s_%s_%s.pdf',
            Str::slug($this->test_name),
            $this->id,
            Carbon::now()->format('Ymd_His')
        );
    }
} 