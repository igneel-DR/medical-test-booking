<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Laboratory;

class TestPackage extends Model
{
    protected $fillable = [
        'name',
        'description',
        'price',
        'is_popular',
        'is_active',
        'laboratory_id'
    ];

    protected $casts = [
        'is_popular' => 'boolean',
        'is_active' => 'boolean',
        'price' => 'float'
    ];

    /**
     * Get the laboratory that owns the test package
     */
    public function laboratory(): BelongsTo
    {
        return $this->belongsTo(Laboratory::class);
    }
}
