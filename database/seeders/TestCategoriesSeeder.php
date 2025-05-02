<?php

namespace Database\Seeders;

use App\Models\TestCategory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TestCategoriesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Blood Tests',
                'count' => 24
            ],
            [
                'name' => 'Urine Analysis',
                'count' => 12
            ],
            [
                'name' => 'Genetic Testing',
                'count' => 8
            ],
            [
                'name' => 'Hormone Panels',
                'count' => 15
            ],
            [
                'name' => 'Allergy Testing',
                'count' => 10
            ],
            [
                'name' => 'Infectious Disease',
                'count' => 18
            ],
            [
                'name' => 'Cancer Screening',
                'count' => 7
            ]
        ];

        foreach ($categories as $category) {
            TestCategory::create($category);
        }
    }
}
