<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TimeSlot;
use Carbon\Carbon;

class TimeSlotSeeder extends Seeder
{
    public function run()
    {
        $days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        $startTime = Carbon::createFromTime(8, 0, 0);
        $endTime = Carbon::createFromTime(17, 0, 0);
        $interval = 30; // 30 minutes interval

        foreach ($days as $day) {
            $currentTime = $startTime->copy();
            
            while ($currentTime < $endTime) {
                $slotEndTime = $currentTime->copy()->addMinutes($interval);
                
                TimeSlot::create([
                    'day' => $day,
                    'start_time' => $currentTime->format('H:i:s'),
                    'end_time' => $slotEndTime->format('H:i:s'),
                    'out_work' => false
                ]);
                
                $currentTime->addMinutes($interval);
            }
        }

        // Mark Sunday as out of work
        TimeSlot::create([
            'day' => 'Sunday',
            'start_time' => '00:00:00',
            'end_time' => '23:59:59',
            'out_work' => true
        ]);
    }
} 