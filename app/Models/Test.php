<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Test extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'description',
        'price',
        'category',
        'duration',
        'preparation',
        'status',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'price' => 'decimal:2',
        'duration' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the laboratories that offer this test.
     */
    public function laboratories()
    {
        return $this->belongsToMany(Laboratory::class, 'laboratory_tests')
            ->withPivot('price', 'status')
            ->withTimestamps();
    }

    /**
     * Get the appointments for this test.
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'test_type_id');
    }
} 