<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PatientResult;
use App\Models\User;
use Carbon\Carbon;

class PatientResultSeeder extends Seeder
{
    public function run(): void
    {
        // Common test names for more realistic data
        $testNames = [
            'Complete Blood Count (CBC)',
            'Lipid Profile',
            'Thyroid Function Test',
            'Glucose Test',
            'Liver Function Test',
            'Kidney Function Test',
            'Hemoglobin A1C',
            'Vitamin D Test',
            'Urinalysis',
            'Cholesterol Test'
        ];

        // Common lab names
        $labNames = [
            'LifeCare Diagnostics',
            'MedExpress Labs',
            'Precision Diagnostics',
            'Central Laboratory',
            'Metro Medical Lab'
        ];

        // Common doctor names with proper titles
        $doctors = [
            'Dr. Sarah Johnson',
            'Dr. Michael Chen',
            'Dr. Robert Williams',
            'Dr. Emily Parker',
            'Dr. James Wilson',
            'Dr. Maria Garcia',
            'Dr. David Kim'
        ];

        // Get all patients (users with 'client' role)
        $patients = User::where('role', 'client')->get();

        // For each patient, create 5-10 test results
        foreach ($patients as $patient) {
            $numResults = rand(5, 10);
            
            for ($i = 0; $i < $numResults; $i++) {
                $isNormal = rand(0, 100) > 30; // 70% chance of being normal
                $reportDate = Carbon::now()->subDays(rand(1, 365));
                
                PatientResult::create([
                    'patient_id' => $patient->id,
                    'test_name' => $testNames[array_rand($testNames)],
                    'lab_name' => $labNames[array_rand($labNames)],
                    'collection_date' => $reportDate->copy()->subHours(rand(2, 48)),
                    'report_date' => $reportDate,
                    'status' => $isNormal ? 'normal' : 'abnormal',
                    'doctor_name' => $doctors[array_rand($doctors)],
                    'summary' => $isNormal 
                        ? 'All test parameters are within normal ranges.'
                        : 'Some parameters show abnormal values. Further investigation may be required.',
                    'recommendations' => $isNormal
                        ? 'Regular follow-up as scheduled.'
                        : 'Follow-up testing recommended in 2 weeks. Consider additional testing if symptoms persist.',
                    'notes' => rand(0, 1) 
                        ? 'Patient reported no unusual symptoms during collection.'
                        : 'Patient reported mild symptoms including fatigue and occasional headaches.',
                ]);
            }
        }
    }
} 