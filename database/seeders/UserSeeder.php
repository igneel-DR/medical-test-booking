<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin user
        User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin'
        ]);

        // Create client user
        User::create([
            'name' => 'Client',
            'email' => 'client@example.com',
            'password' => bcrypt('password'),
            'role' => 'client'
        ]);

        // Create lab owner user
        User::create([
            'name' => 'Lab Owner',
            'email' => 'lab@example.com',
            'password' => bcrypt('password'),
            'role' => 'lab_owner'
        ]);

        // Create doctor user
        User::create([
            'name' => 'Doctor',
            'email' => 'doctor@example.com',
            'password' => bcrypt('password'),
            'role' => 'doctor'
        ]);
    }
} 