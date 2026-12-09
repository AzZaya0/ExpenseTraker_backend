@extends('layouts.app')
@section('title', 'Categories')

@section('content')
<div class="row justify-content-center">
    <div class="col-lg-8">
        <h1 class="h4 mb-3">Categories</h1>

        <form method="POST" action="{{ route('categories.store') }}" class="card card-body shadow-sm mb-3">
            @csrf
            <div class="input-group has-validation">
                <input name="name" value="{{ old('name') }}" maxlength="50" required placeholder="New category name"
                       class="form-control @error('name') is-invalid @enderror">
                <button class="btn btn-primary"><i class="bi bi-plus-lg"></i> Add</button>
                @error('name') <div class="invalid-feedback">{{ $message }}</div> @enderror
            </div>
        </form>

        <div class="card shadow-sm">
            <ul class="list-group list-group-flush">
                @forelse ($categories as $category)
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <a href="{{ route('expenses.index', ['category_id' => $category->id]) }}" class="fw-semibold text-decoration-none">{{ $category->name }}</a>
                            <div class="small text-muted">
                                {{ $category->expenses_count }} {{ Str::plural('expense', $category->expenses_count) }}
                                · £{{ number_format($category->expenses_sum_amount ?? 0, 2) }} total
                            </div>
                        </div>
                        <form method="POST" action="{{ route('categories.destroy', $category) }}"
                              onsubmit="return confirm('Delete this category? Its expenses will become Uncategorised.')">
                            @csrf @method('DELETE')
                            <button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button>
                        </form>
                    </li>
                @empty
                    <li class="list-group-item text-muted">No categories yet.</li>
                @endforelse
            </ul>
        </div>
    </div>
</div>
@endsection
