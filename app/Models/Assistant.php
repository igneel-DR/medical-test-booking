<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Assistant extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'laboratory_id',
        'position',
        'status'
    ];

    /**
     * Get the user that owns the assistant.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the laboratory that the assistant belongs to.
     */
    public function laboratory()
    {
        return $this->belongsTo(Laboratory::class);
    }
}
