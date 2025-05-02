<?php

namespace Database\Seeders;

use App\Models\TestType;
use Illuminate\Database\Seeder;

class TestTypeSeeder extends Seeder
{
    public function run(): void
    {
        $testTypes = [
            [
                'name' => 'Complete Blood Count (CBC)',
                'price' => 45.00,
                'description' => 'Evaluates overall health and detects a wide range of disorders.',
                'is_active' => true,
                //'laboratory_id'=> 1,
            ],
            [
                'name' => 'Lipid Profile',
                'price' => 60.00,
                'description' => 'Measures cholesterol levels and helps assess heart disease risk.',
                'is_active' => true,
                //'laboratory_id' => 1,
            ],
            [
                'name' => 'Thyroid Function Test',
                'price' => 85.00,
                'description' => 'Checks how well your thyroid gland is working.',
                'is_active' => true,
                //'laboratory_id' => 1,
            ],
            [
                'name' => 'Glucose Test',
                'price' => 30.00,
                'description' => 'Measures blood sugar levels to screen for diabetes.',
                'is_active' => true,
                //'laboratory_id' => 1,
            ],
            [
                'name' => 'Liver Function Test',
                'price' => 70.00,
                'description' => 'Assesses liver function and checks for liver damage.',
                'is_active' => true,
                //'laboratory_id' => 1,
            ],
        ];

        foreach ($testTypes as $testType) {
            TestType::create($testType);
        }
    }
} 