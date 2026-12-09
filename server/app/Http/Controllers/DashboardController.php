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
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->with('category')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->category?->name ?? 'Uncategorised',
                'total' => round((float) $row->total, 2),
            ])
            ->sortByDesc('total')
            ->values();

        // Totals for the last 6 months (for the bar chart)
        $monthly = collect(range(5, 0))->map(function (int $back) use ($user, $monthStart) {
            $m = $monthStart->copy()->subMonthsNoOverflow($back)->format('Y-m');

            return [
                'label' => Carbon::createFromFormat('Y-m-d', $m.'-01')->format('M Y'),
                'total' => round((float) $user->expenses()->inMonth($m)->sum('amount'), 2),
            ];
        });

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
            'recent' => ExpenseResource::collection($recent),
        ]);
    }
}
