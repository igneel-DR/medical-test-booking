<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Laboratory;
use App\Models\TestType;

class LaboratoryTestTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all laboratories and test types
        $laboratories = Laboratory::all();
        $testTypes = TestType::all();
        
        // For each laboratory, assign some test types with custom prices
        foreach ($laboratories as $laboratory) {
            // Assign all test types to the laboratory with a custom price
            foreach ($testTypes as $index => $testType) {
                // Skip some test types randomly to make it more realistic
                if (rand(0, 10) > 7) {
                    continue;
                }
                
                // Calculate a custom price (base price + random markup)
                $markup = rand(5, 20); // Random markup between 5% and 20%
                $customPrice = $testType->price * (1 + ($markup / 100));
                
                // Round to 2 decimal places
                $customPrice = round($customPrice, 2);
                
                // Randomly set active status (80% chance of being active)
                $isActive = rand(0, 10) > 2;
                
                // Create the pivot record
                DB::table('laboratory_test_types')->insert([
                    'laboratory_id' => $laboratory->id,
                    'test_type_id' => $testType->id,
                    'price' => $customPrice,
                    'is_active' => $isActive,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }
}
