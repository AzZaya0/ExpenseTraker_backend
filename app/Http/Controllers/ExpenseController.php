<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExpenseController extends Controller
{
    public function index(Request $request): View
    {
        $expenses = $this->filteredQuery($request)
            ->with('category')
            ->latest('spent_on')->latest('id')
            ->paginate(15)
            ->withQueryString();

        return view('expenses.index', [
            'expenses' => $expenses,
            'categories' => $request->user()->categories()->orderBy('name')->get(),
            'filteredTotal' => (float) $this->filteredQuery($request)->sum('amount'),
        ]);
    }

    public function create(Request $request): View
    {
        return view('expenses.create', [
            'expense' => new Expense(['spent_on' => now()]),
            'categories' => $request->user()->categories()->orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->user()->expenses()->create($this->validated($request));

        return redirect()->route('expenses.index')->with('success', 'Expense added.');
    }

    public function edit(Request $request, Expense $expense): View
    {
        $this->authorizeOwner($request, $expense);

        return view('expenses.edit', [
            'expense' => $expense,
            'categories' => $request->user()->categories()->orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Expense $expense): RedirectResponse
    {
        $this->authorizeOwner($request, $expense);
        $expense->update($this->validated($request));

        return redirect()->route('expenses.index')->with('success', 'Expense updated.');
    }

    public function destroy(Request $request, Expense $expense): RedirectResponse
    {
        $this->authorizeOwner($request, $expense);
        $expense->delete();

        return back()->with('success', 'Expense deleted.');
    }

    /** Download the (filtered) expenses as a CSV file. */
    public function export(Request $request): StreamedResponse
    {
        $expenses = $this->filteredQuery($request)->with('category')->orderBy('spent_on')->get();

        return response()->streamDownload(function () use ($expenses) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Date', 'Title', 'Category', 'Amount', 'Notes']);
            foreach ($expenses as $e) {
                fputcsv($out, [
                    $e->spent_on->format('Y-m-d'),
                    $e->title,
                    $e->category?->name ?? 'Uncategorised',
                    $e->amount,
                    $e->notes,
                ]);
            }
            fclose($out);
        }, 'expenses-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    /** Users may only see and change their own expenses. */
    private function authorizeOwner(Request $request, Expense $expense): void
    {
        abort_if((int) $expense->user_id !== (int) $request->user()->id, 403);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:99999999.99'],
            'spent_on' => ['required', 'date', 'before_or_equal:today'],
            // Category must belong to the logged-in user
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('user_id', $request->user()->id)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);
    }

    /** The user's expenses, narrowed by the month / category / search filters. */
    private function filteredQuery(Request $request): HasMany
    {
        $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
            'category_id' => ['nullable', 'integer'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = $request->user()->expenses();

        if ($request->filled('month')) {
            $query->inMonth($request->input('month'));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('search')) {
            $query->where('title', 'like', '%'.$request->input('search').'%');
        }

        return $query;
    }
}
