<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Notifications\AppointmentScheduled;
use App\Notifications\DoctorNote;
use App\Notifications\TestResultReady;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class DemoNotifications extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'demo:notifications {--user= : User ID to send notifications to (optional)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create demo notifications for testing';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $userId = $this->option('user');
        
        if ($userId) {
            $user = User::find($userId);
            
            if (!$user) {
                $this->error("User with ID {$userId} not found.");
                return 1;
            }
            
            $this->createDemoNotificationsForUser($user);
            $this->info("Demo notifications created for user: {$user->name} (ID: {$user->id})");
        } else {
            // Get all users or limit to a specific number
            $users = User::take(5)->get();
            
            foreach ($users as $user) {
                $this->createDemoNotificationsForUser($user);
            }
            
            $this->info("Demo notifications created for {$users->count()} users.");
        }
        
        return 0;
    }
    
    /**
     * Create demo notifications for a specific user
     */
    private function createDemoNotificationsForUser(User $user)
    {
        // Create a demo appointment
        $appointment = (object)[
            'id' => rand(1000, 9999),
            'date' => now()->addDays(rand(1, 10))->format('Y-m-d'),
            'time' => sprintf('%02d:%02d', rand(8, 17), rand(0, 59)),
            'test_name' => $this->getRandomTestName(),
        ];
        
        // Create a demo test result
        $result = (object)[
            'id' => rand(1000, 9999),
            'test_name' => $this->getRandomTestName(),
        ];
        
        // Create a demo doctor note
        $note = (object)[
            'id' => rand(1000, 9999),
        ];
        
        $doctorName = $this->getRandomDoctorName();
        
        // Send notifications
        $user->notify(new AppointmentScheduled($appointment));
        $this->line("- Sent appointment notification");
        
        sleep(1); // Add a small delay to ensure different timestamps
        
        $user->notify(new TestResultReady($result));
        $this->line("- Sent test result notification");
        
        sleep(1); // Add a small delay to ensure different timestamps
        
        $user->notify(new DoctorNote($note, $doctorName));
        $this->line("- Sent doctor note notification");
    }
    
    /**
     * Get a random test name
     */
    private function getRandomTestName(): string
    {
        $tests = [
            'Complete Blood Count (CBC)',
            'Thyroid Function Test',
            'Glucose Test',
            'Liver Function Test',
            'Kidney Function Test',
            'Cholesterol Panel',
            'Hemoglobin A1C',
            'Urinalysis',
            'Vitamin D Test',
            'Electrolyte Panel',
        ];
        
        return $tests[array_rand($tests)];
    }
    
    /**
     * Get a random doctor name
     */
    private function getRandomDoctorName(): string
    {
        $names = [
            'Smith',
            'Johnson',
            'Williams',
            'Jones',
            'Brown',
            'Davis',
            'Miller',
            'Wilson',
            'Moore',
            'Taylor',
        ];
        
        return $names[array_rand($names)];
    }
}
