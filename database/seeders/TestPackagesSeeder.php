<?php

namespace Database\Seeders;

use App\Models\TestPackage;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Auth;

class TestPackagesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $packages = [
            [
                'name' => 'Basic Health Checkup',
                'description' => 'Complete blood count, lipid profile, glucose test',
                'price' => 99.00,
                'is_popular' => true,
                'laboratory_id' => 3,
            ],
            [
                'name' => 'Comprehensive Panel',
                'description' => 'Full body checkup with 30+ parameters',
                'price' => 249.00,
                'is_popular' => true,
                'laboratory_id' => 3,
            ],
            [
                'name' => 'Cardiac Risk Assessment',
                'description' => 'Lipid profile, ECG, cardiac markers',
                'price' => 179.00,
                'is_popular' => true,
                'laboratory_id' => 3,
            ],
            [
                'name' => 'Women\'s Health Package',
                'description' => 'Hormonal assays, vitamin levels, CBC',
                'price' => 189.00,
                'is_popular' => false,
                'laboratory_id' => 3,
            ],
            [
                'name' => 'Men\'s Health Screening',
                'description' => 'PSA, testosterone, general health markers',
                'price' => 169.00,
                'is_popular' => false,
                'laboratory_id' => 3,
            ],
            [
                'name' => 'Diabetes Risk Assessment',
                'description' => 'HbA1c, fasting glucose, insulin levels',
                'price' => 129.00,
                'is_popular' => false,
                'laboratory_id' => 3,
            ]
        ];

        foreach ($packages as $package) {
            TestPackage::create($package);
        }
    }
}
