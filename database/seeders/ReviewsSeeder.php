<?php

namespace Database\Seeders;

use App\Models\Review;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ReviewsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $reviews = [
            [
                'text' => 'The testing process was quick and the results were delivered promptly. Excellent service!',
                'author' => 'Sarah J.',
                'rating' => 5,
                'laboratory_id' => 1
            ],
            [
                'text' => 'Very professional staff and clean facilities. Highly recommended.',
                'author' => 'Michael T.',
                'rating' => 5,
                'laboratory_id' => 2
            ],
            [
                'text' => 'Great experience overall. The staff was friendly and the process was smooth.',
                'author' => 'Emma R.',
                'rating' => 4,
                'laboratory_id' => 3
            ],
            [
                'text' => 'The laboratory is well-equipped with modern technology. Results were accurate.',
                'author' => 'David M.',
                'rating' => 5,
                'laboratory_id' => 1
            ],
            [
                'text' => 'Waiting time was minimal and the staff was courteous and professional.',
                'author' => 'Jennifer L.',
                'rating' => 4,
                'laboratory_id' => 2
            ],
            [
                'text' => 'I appreciate the detailed explanation of my test results. Very thorough service.',
                'author' => 'Robert K.',
                'rating' => 5,
                'laboratory_id' => 3
            ],
        ];

        foreach ($reviews as $review) {
            Review::create($review);
        }
    }
}
