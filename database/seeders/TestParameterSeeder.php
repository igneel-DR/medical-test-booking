<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TestParameter;

class TestParameterSeeder extends Seeder
{
    public function run(): void
    {
        // Common test parameters with their units and reference ranges
        $commonParameters = [
            [
                'name' => 'Hemoglobin (Hb)',
                'unit' => 'g/dL',
                'reference_range' => '13.5-17.5',
            ],
            [
                'name' => 'Red Blood Cells (RBC)',
                'unit' => 'million/μL',
                'reference_range' => '4.5-5.9',
            ],
            [
                'name' => 'White Blood Cells (WBC)',
                'unit' => 'thousand/μL',
                'reference_range' => '4.5-11.0',
            ],
            [
                'name' => 'Platelets',
                'unit' => 'thousand/μL',
                'reference_range' => '150-450',
            ],
            [
                'name' => 'Hematocrit (Hct)',
                'unit' => '%',
                'reference_range' => '41-50',
            ],
            [
                'name' => 'Mean Corpuscular Volume (MCV)',
                'unit' => 'fL',
                'reference_range' => '80-96',
            ],
            [
                'name' => 'Neutrophils',
                'unit' => '%',
                'reference_range' => '40-60',
            ],
            [
                'name' => 'Lymphocytes',
                'unit' => '%',
                'reference_range' => '20-40',
            ],
            [
                'name' => 'Monocytes',
                'unit' => '%',
                'reference_range' => '2-8',
            ],
            [
                'name' => 'Eosinophils',
                'unit' => '%',
                'reference_range' => '1-4',
            ],
        ];

        foreach (\App\Models\PatientResult::all() as $result) {
            foreach ($commonParameters as $param) {
                // Randomly decide if this parameter will be normal or not
                $isNormal = rand(0, 100) > 20; // 80% chance of being normal

                TestParameter::create([
                    'test_result_id' => $result->id,
                    'name' => $param['name'],
                    'value' => $this->generateValue($param['reference_range'], $isNormal),
                    'unit' => $param['unit'],
                    'reference_range' => $param['reference_range'],
                    'status' => $isNormal ? 'normal' : (rand(0, 100) > 50 ? 'abnormal' : 'critical'),
                ]);
            }
        }
    }

    private function generateValue($range, $isNormal)
    {
        list($min, $max) = explode('-', $range);
        $min = floatval($min);
        $max = floatval($max);

        if ($isNormal) {
            return number_format(rand($min * 100, $max * 100) / 100, 1);
        } else {
            // Generate abnormal value (either too high or too low)
            return rand(0, 1) 
                ? number_format(($max + rand(1, 5)) + (rand(0, 100) / 100), 1)
                : number_format(($min - rand(1, 5)) + (rand(0, 100) / 100), 1);
        }
    }
} 