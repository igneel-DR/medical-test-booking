<?php

namespace App\Models;

//use MongoDB\Laravel\Auth\User as Authenticatable;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Facades\Storage;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    //protected $connection = 'mongodb';
    protected $fillable = [
        'name',
        'email',
        'password',
        'google_id',
        'role',
        'profile_photo',
        'last_active_at'
    ];
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'last_active_at' => 'datetime',
    ];
    
    /**
     * The accessors to append to the model's array form.
     *
     * @var array<int, string>
     */
    protected $appends = [
        'address',
        'profile_photo',
        'gender',
        'phone_number',
    ];
    
    // Role checks
    public function isAdmin() { return $this->role === 'admin'; }
    public function isClient() { return $this->role === 'client'; }
    public function isLabOwner() { return $this->role === 'lab_owner'; }
    public function isAssistant() { return $this->role === 'assistant'; }
    
    // Define relationships
    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }
    
    public function laboratory()
    {
        return $this->hasOne(Laboratory::class, 'user_id');
    }
    
    /**
     * Get the profile associated with the user.
     */
    public function profile()
    {
        return $this->hasOne(Profile::class);
    }
    
    /**
     * Get the assistant associated with the user.
     */
    public function assistant()
    {
        return $this->hasOne(Assistant::class);
    }
    
    /**
     * Create or get the user's profile
     */
    public function getProfileAttribute()
    {
        return $this->profile()->firstOrCreate([
            'user_id' => $this->id,
        ]);
    }
    
    /**
     * Get the user's phone number from profile.
     */
    public function getPhoneNumberAttribute()
    {
        return $this->profile->phone_number;
    }
    
    /**
     * Set the user's phone number in profile.
     */
    public function setPhoneNumberAttribute($value)
    {
        $this->profile->update(['phone_number' => $value]);
    }
    
    /**
     * Get the user's address from profile.
     */
    public function getAddressAttribute()
    {
        return $this->profile->address;
    }
    
    /**
     * Set the user's address in profile.
     */
    public function setAddressAttribute($value)
    {
        $this->profile->update(['address' => $value]);
    }
    
    /**
     * Get the user's full address as a string
     */
    public function getFullAddressAttribute()
    {
        $profile = $this->profile;
        $parts = [$profile->address, $profile->city, $profile->state, $profile->postal_code, $profile->country];
        return implode(', ', array_filter($parts));
    }

    /**
     * Get the URL for the user's profile photo.
     *
     * @return string
     */
    public function getProfilePhotoAttribute()
    {
        if ($this->attributes['profile_photo']) {
            
            error_log(Storage::url($this->attributes['profile_photo']));
            return Storage::url($this->attributes['profile_photo']);
        }
        
        // Generate a default avatar using initials
        $name = trim($this->name);
        $initials = strtoupper(substr($name, 0, 1));
        if (strpos($name, ' ') !== false) {
            $nameParts = explode(' ', $name);
            $initials = strtoupper(substr($nameParts[0], 0, 1) . substr(end($nameParts), 0, 1));
        }
        
        return "https://ui-avatars.com/api/?name={$initials}&color=7F9CF5&background=EBF4FF";
    }

    /**
     * Get the user's gender from profile.
     */
    public function getGenderAttribute()
    {
        return $this->profile->gender;
    }
    
    /**
     * Set the user's gender in profile.
     */
    public function setGenderAttribute($value)
    {
        $this->profile->update(['gender' => $value]);
    }
}