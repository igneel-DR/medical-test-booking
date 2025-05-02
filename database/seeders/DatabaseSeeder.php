<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create initial users
        User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin'
        ]);
        User::create([
            'name' => 'Client',
            'email' => 'client@example.com',
            'password' => bcrypt('password'),
            'role' => 'client'
        ]);
        User::create([
            'name' => 'Lab Owner',
            'email' => 'lab@example.com',
            'password' => bcrypt('password'),
            'role' => 'lab_owner'
        ]);

        // Call other seeders
        $this->call([
            LaboratoriesTableSeeder::class,
            PatientResultSeeder::class,
            TestParameterSeeder::class,
            TimeSlotSeeder::class,
            TestTypeSeeder::class,
            WorkingHoursSeeder::class,
            ReviewsSeeder::class,
            TestCategoriesSeeder::class,
            TestPackagesSeeder::class,
            ProfilesTableSeeder::class,
            LaboratoryTestTypeSeeder::class,
        ]);
    }
}