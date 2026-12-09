<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    /** Set (or change) the budget for one month. */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'month' => ['required', 'date_format:Y-m'],
            'amount' => ['required', 'numeric', 'min:0', 'max:99999999.99'],
        ]);

        $request->user()->budgets()->updateOrCreate(
            ['month' => $data['month']],
            ['amount' => $data['amount']],
        );

        return back()->with('success', 'Budget saved.');
    }
}
