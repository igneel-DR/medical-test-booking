<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class LaboratoriesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('laboratories')->insert([
            [
                'user_id' => 3,
                'name' => 'Alpha Diagnostics',
                'address' => '123 Medical Street, Cityville',
                'status' => 'active',
                'testsAvailable' => 120,
                'totalTests' => 5000,
                'appointmentsToday' => 45,
                'staffCount' => 25,
                'rating' => 4.5,
                'lastUpdated' => now(),
                'image' => 'images/labs/alpha_diagnostics.jpg',
                'testCategories' => 'Blood,Urine,Imaging',
            ],
            [
                'user_id' => 3,
                'name' => 'Beta Labs',
                'address' => '456 Health Avenue, Townsville',
                'status' => 'inactive',
                'testsAvailable' => 80,
                'totalTests' => 3000,
                'appointmentsToday' => 30,
                'staffCount' => 18,
                'rating' => 4.2,
                'lastUpdated' => now(),
                'image' => 'images/labs/beta_labs.jpg',
                'testCategories' => 'Genetic,Pathology,Specialized',
            ],
            [
                'user_id' => 3,
                'name' => 'Gamma Medical Center',
                'address' => '789 Care Road, Metro City',
                'status' => 'pending',
                'testsAvailable' => 150,
                'totalTests' => 7000,
                'appointmentsToday' => 60,
                'staffCount' => 30,
                'rating' => 4.7,
                'lastUpdated' => now(),
                'image' => 'images/labs/gamma_medical.jpg',
                'testCategories' => 'Blood,Urine,Specialized,Rapid Tests',
            ],
        ]);
    }
}
