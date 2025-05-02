<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Laboratory extends Model
{
    //public $timestamps = false;
    
    protected $fillable = [
        'name',
        'address',
        'status',
        'testsAvailable',
        'totalTests',
        'appointmentsToday',
        'staffCount',
        'rating',
        'lastUpdated',
        'image',
        'testCategories',
        'user_id'
    ];
    
    public function testTypes()
    {
        return $this->belongsToMany(TestType::class, 'laboratory_test_types')
            ->withPivot('price')
            ->withTimestamps();
    }
    
    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }
    
    public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the assistants for the laboratory.
     */
    public function assistants()
    {
        return $this->hasMany(Assistant::class);
    }
}
