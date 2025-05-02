<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
//use MongoDB\Laravel\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\DB;

class TestParameter extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'value',
        'unit',
        'reference_range',
        'status',
        'test_result_id'
    ];

    public function testResult()
    {
        return $this->belongsTo(PatientResult::class, 'test_result_id');
    }
} 