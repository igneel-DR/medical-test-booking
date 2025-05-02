<?php

namespace Database\Seeders;

use App\Models\WorkingHour;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class WorkingHoursSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $workingHours = [
            [
                'day' => 'Monday - Friday',
                'hours' => '8:00 AM - 8:00 PM',
                'laboratory_id' => 1
            ],
            [
                'day' => 'Saturday',
                'hours' => '9:00 AM - 5:00 PM',
                'laboratory_id' => 1
            ],
            [
                'day' => 'Sunday',
                'hours' => '10:00 AM - 2:00 PM',
                'laboratory_id' => 1
            ],
            [
                'day' => 'Monday - Friday',
                'hours' => '7:00 AM - 7:00 PM',
                'laboratory_id' => 2
            ],
            [
                'day' => 'Saturday',
                'hours' => '8:00 AM - 4:00 PM',
                'laboratory_id' => 2
            ],
            [
                'day' => 'Sunday',
                'hours' => 'Closed',
                'laboratory_id' => 2
            ],
            [
                'day' => 'Monday - Friday',
                'hours' => '7:30 AM - 9:00 PM',
                'laboratory_id' => 3
            ],
            [
                'day' => 'Saturday',
                'hours' => '8:30 AM - 6:00 PM',
                'laboratory_id' => 3
            ],
            [
                'day' => 'Sunday',
                'hours' => '9:00 AM - 2:00 PM',
                'laboratory_id' => 3
            ],
        ];

        foreach ($workingHours as $hours) {
            WorkingHour::create($hours);
        }
    }
}
