<?php

namespace App\Models;

//use MongoDB\Laravel\Auth\User as Authenticatable;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    //protected $connection = 'mongodb';
    protected $fillable = [
        'name',
        'email',
        'password',
        'google_id',
        'role'
    ];
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];
    // Role checks
    public function isAdmin() { return $this->role === 'admin'; }
    public function isClient() { return $this->role === 'client'; }
    public function isLabOwner() { return $this->role === 'lab_owner'; }
    public function isDoctor() { return $this->role === 'doctor'; }
}