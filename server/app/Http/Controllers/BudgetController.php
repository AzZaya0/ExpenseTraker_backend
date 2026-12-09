<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    /** Set (or change) the budget for one month. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'month' => ['required', 'date_format:Y-m'],
            'amount' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
        ]);

        $budget = $request->user()->budgets()->updateOrCreate(
            ['month' => $data['month']],
            ['amount' => $data['amount']],
        );

        return response()->json([
            'message' => 'Budget saved.',
            'budget' => ['month' => $budget->month, 'amount' => (float) $budget->amount],
        ]);
    }
}
