<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class SharedResult extends Model
{
    protected $fillable = [
        'result_id',
        'share_code',
        'expires_at',
        'is_active'
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'is_active' => 'boolean'
    ];

    public static function generateShareCode()
    {
        return strtoupper(Str::random(6));
    }

    public function result()
    {
        return $this->belongsTo(PatientResult::class, 'result_id');
    }
}