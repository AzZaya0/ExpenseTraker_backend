<?php

namespace App\Http\Controllers;

use App\Http\Resources\ExpenseResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate(['month' => ['nullable', 'date_format:Y-m']]);

        $user = $request->user();
        $month = $request->input('month', now()->format('Y-m'));
        $monthStart = Carbon::createFromFormat('Y-m-d', $month.'-01');

        $total = (float) $user->expenses()->inMonth($month)->sum('amount');
        $count = $user->expenses()->inMonth($month)->count();
        $budget = $user->budgets()->where('month', $month)->first();

        // Spending per category this month (for the doughnut chart)
        $byCategory = $user->expenses()
            ->inMonth($month)
            ->selectRaw('category_id, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('category_id')
            ->with('category')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->category?->name ?? 'Uncategorised',
                'total' => round((float) $row->total, 2),
                'count' => (int) $row->count,
            ])
            ->sortByDesc('total')
            ->values();

        // Totals and budgets for the last 6 months (for the trend chart)
        $months = collect(range(5, 0))->map(fn (int $back) => $monthStart->copy()->subMonthsNoOverflow($back)->format('Y-m'));
        $budgets = $user->budgets()->whereIn('month', $months)->pluck('amount', 'month');
        $monthly = $months->map(fn (string $m) => [
            'month' => $m,
            'label' => Carbon::createFromFormat('Y-m-d', $m.'-01')->format('M Y'),
            'total' => round((float) $user->expenses()->inMonth($m)->sum('amount'), 2),
            'budget' => isset($budgets[$m]) ? (float) $budgets[$m] : null,
        ]);

        // Spending per day of the month, zero-filled (for the spending pace chart)
        $perDay = $user->expenses()->inMonth($month)
            ->selectRaw('spent_on, SUM(amount) as total')
            ->groupBy('spent_on')
            ->get()
            ->mapWithKeys(fn ($row) => [$row->spent_on->day => round((float) $row->total, 2)]);
        $daily = collect(range(1, $monthStart->daysInMonth))->map(fn (int $day) => $perDay[$day] ?? 0)->values();

        // Biggest single expense this month (for insights)
        $largest = $user->expenses()->inMonth($month)->with('category')
            ->orderByDesc('amount')->orderByDesc('spent_on')->first();

        // Average monthly spend per category over the 3 months before this one (for insights)
        $baselineStart = $monthStart->copy()->subMonthsNoOverflow(3)->startOfMonth();
        $baselineEnd = $monthStart->copy()->subMonthNoOverflow()->endOfMonth();
        $categoryBaseline = $user->expenses()
            ->whereBetween('spent_on', [$baselineStart->toDateString(), $baselineEnd->toDateString()])
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->with('category')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->category?->name ?? 'Uncategorised',
                'average' => round((float) $row->total / 3, 2),
            ])
            ->values();

        $recent = $user->expenses()->with('category')
            ->latest('spent_on')->latest('id')->take(5)->get();

        return response()->json([
            'month' => $month,
            'month_label' => $monthStart->format('F Y'),
            'prev_month' => $monthStart->copy()->subMonthNoOverflow()->format('Y-m'),
            'next_month' => $monthStart->copy()->addMonthNoOverflow()->format('Y-m'),
            'total' => round($total, 2),
            'count' => $count,
            'budget' => $budget ? (float) $budget->amount : null,
            'by_category' => $byCategory,
            'monthly' => $monthly,
            'daily' => $daily,
            'largest' => $largest ? new ExpenseResource($largest) : null,
            'category_baseline' => $categoryBaseline,
            'recent' => ExpenseResource::collection($recent),
        ]);
    }
}
