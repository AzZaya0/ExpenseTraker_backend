<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class CategoryController extends Controller
{
    public function index(Request $request): View
    {
        return view('categories.index', [
            'categories' => $request->user()->categories()
                ->withCount('expenses')
                ->withSum('expenses', 'amount')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => [
                'required', 'string', 'max:50',
                Rule::unique('categories')->where('user_id', $request->user()->id),
            ],
        ]);

        $request->user()->categories()->create($data);

        return back()->with('success', 'Category added.');
    }

    public function destroy(Request $request, Category $category): RedirectResponse
    {
        abort_if((int) $category->user_id !== (int) $request->user()->id, 403);
        $category->delete(); // its expenses become "Uncategorised"

        return back()->with('success', 'Category deleted.');
    }
}
