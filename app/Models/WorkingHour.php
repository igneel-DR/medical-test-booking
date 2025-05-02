<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WorkingHour extends Model
{
    protected $fillable = [
        'day',
        'hours',
        'laboratory_id'
    ];
    
    public function laboratory()
    {
        return $this->belongsTo(Laboratory::class);
    }
}
