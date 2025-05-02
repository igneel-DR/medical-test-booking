<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'key',
        'value',
        'group',
        'type',
        'is_public',
        'description',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_public' => 'boolean',
    ];

    /**
     * Get the value of the setting with casting
     *
     * @return mixed
     */
    public function getTypedValueAttribute()
    {
        switch ($this->type) {
            case 'boolean':
                return filter_var($this->value, FILTER_VALIDATE_BOOLEAN);
            case 'integer':
                return (int) $this->value;
            case 'float':
                return (float) $this->value;
            case 'array':
                return json_decode($this->value, true);
            case 'object':
                return json_decode($this->value);
            default:
                return $this->value;
        }
    }

    /**
     * Get a setting by key
     *
     * @param string $key
     * @param mixed $default
     * @return mixed
     */
    public static function get(string $key, $default = null)
    {
        $setting = static::where('key', $key)->first();
        
        if (!$setting) {
            return $default;
        }
        
        return $setting->typed_value;
    }

    /**
     * Set a setting value
     *
     * @param string $key
     * @param mixed $value
     * @param array $attributes
     * @return Setting
     */
    public static function set(string $key, $value, array $attributes = [])
    {
        $setting = static::firstOrNew(['key' => $key]);
        
        // Set the value
        $setting->value = is_array($value) || is_object($value) 
            ? json_encode($value) 
            : (string) $value;
        
        // Set any additional attributes
        foreach ($attributes as $attribute => $attributeValue) {
            $setting->{$attribute} = $attributeValue;
        }
        
        $setting->save();
        
        return $setting;
    }

    /**
     * Get all settings in a specific group
     *
     * @param string $group
     * @return array
     */
    public static function group(string $group)
    {
        return static::where('group', $group)
            ->get()
            ->mapWithKeys(function ($setting) {
                return [$setting->key => $setting->typed_value];
            })
            ->toArray();
    }

    /**
     * Get all public settings
     *
     * @return array
     */
    public static function public()
    {
        return static::where('is_public', true)
            ->get()
            ->mapWithKeys(function ($setting) {
                return [$setting->key => $setting->typed_value];
            })
            ->toArray();
    }
} 