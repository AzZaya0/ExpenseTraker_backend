<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            $request->user()->categories()
                ->withCount('expenses')
                ->withSum('expenses', 'amount')
                ->orderBy('name')
                ->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => [
                'required', 'string', 'max:50',
                Rule::unique('categories')->where('user_id', $request->user()->id),
            ],
        ]);

        $category = $request->user()->categories()->create($data);

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    public function update(Request $request, Category $category): CategoryResource
    {
        abort_if((int) $category->user_id !== (int) $request->user()->id, 403);

        $data = $request->validate([
            'name' => [
                'required', 'string', 'max:50',
                Rule::unique('categories')->where('user_id', $request->user()->id)->ignore($category->id),
            ],
        ]);

        $category->update($data);

        return new CategoryResource($category);
    }

    public function destroy(Request $request, Category $category): JsonResponse
    {
        abort_if((int) $category->user_id !== (int) $request->user()->id, 403);
        $category->delete(); // its expenses become "Uncategorised"

        return response()->json(['message' => 'Category deleted.']);
    }
}
