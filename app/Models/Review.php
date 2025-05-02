<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = [
        'text',
        'author',
        'rating',
        'laboratory_id'
    ];
    
    public function laboratory()
    {
        return $this->belongsTo(Laboratory::class);
    }
}
