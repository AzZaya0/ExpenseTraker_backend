<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Creates a demo account with 6 months of sample expenses.
     * Run with: php artisan migrate:fresh --seed
     * Log in with demo@example.com / password
     */
    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'demo@example.com'],
            ['name' => 'Demo User', 'password' => 'password'],
        );
        $user->createDefaultCategories();
        $categories = $user->categories()->pluck('id', 'name');

        $samples = [
            ['Weekly shop', 'Food', 40, 90],
            ['Lunch', 'Food', 6, 15],
            ['Bus pass', 'Transport', 20, 30],
            ['Train ticket', 'Transport', 10, 45],
            ['Electricity bill', 'Bills', 55, 80],
            ['Phone bill', 'Bills', 15, 25],
            ['New trainers', 'Shopping', 40, 90],
            ['Cinema', 'Entertainment', 10, 20],
            ['Pharmacy', 'Health', 5, 20],
        ];

        for ($back = 5; $back >= 0; $back--) {
            $month = now()->startOfMonth()->subMonthsNoOverflow($back);
            $lastDay = $back === 0 ? now()->day : $month->daysInMonth;

            foreach ($samples as [$title, $category, $min, $max]) {
                $user->expenses()->create([
                    'title' => $title,
                    'category_id' => $categories[$category],
                    'amount' => mt_rand($min * 100, $max * 100) / 100,
                    'spent_on' => $month->copy()->day(mt_rand(1, $lastDay))->toDateString(),
                ]);
            }
        }

        $user->budgets()->updateOrCreate(['month' => now()->format('Y-m')], ['amount' => 450]);
    }
}
