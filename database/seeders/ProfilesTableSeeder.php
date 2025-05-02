<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Profile;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class ProfilesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create();
        
        // Create profiles for all users who don't have one
        $users = User::whereDoesntHave('profile')->get();
        
        foreach ($users as $user) {
            Profile::create([
                'user_id' => $user->id,
                'phone_number' => $faker->phoneNumber(),
                'address' => $faker->streetAddress()
            ]);
            
            $this->command->info("Created profile for user {$user->name}");
        }
    }
}
