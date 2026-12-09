@extends('layouts.app')
@section('title', 'Expenses')

@section('content')
<div class="d-flex justify-content-between align-items-center mb-3">
    <h1 class="h4 mb-0">Expenses</h1>
    <div class="d-flex gap-2">
        <a href="{{ route('expenses.export', request()->query()) }}" class="btn btn-outline-secondary"><i class="bi bi-download"></i> Export CSV</a>
        <a href="{{ route('expenses.create') }}" class="btn btn-primary"><i class="bi bi-plus-lg"></i> Add expense</a>
    </div>
</div>

<form method="GET" class="card card-body shadow-sm mb-3">
    <div class="row g-2 align-items-end">
        <div class="col-md-3">
            <label class="form-label small" for="month">Month</label>
            <input type="month" id="month" name="month" value="{{ request('month') }}" class="form-control">
        </div>
        <div class="col-md-3">
            <label class="form-label small" for="category_id">Category</label>
            <select id="category_id" name="category_id" class="form-select">
                <option value="">All categories</option>
                @foreach ($categories as $category)
                    <option value="{{ $category->id }}" @selected(request('category_id') == $category->id)>{{ $category->name }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-md-4">
            <label class="form-label small" for="search">Search</label>
            <input id="search" name="search" value="{{ request('search') }}" class="form-control" placeholder="e.g. Tesco">
        </div>
        <div class="col-md-2 d-flex gap-2">
            <button class="btn btn-primary w-100">Filter</button>
            <a href="{{ route('expenses.index') }}" class="btn btn-outline-secondary" title="Clear"><i class="bi bi-x-lg"></i></a>
        </div>
    </div>
</form>

<div class="card shadow-sm">
    <div class="card-body">
        <p class="text-muted mb-2">Total: <strong class="text-dark">£{{ number_format($filteredTotal, 2) }}</strong>
            ({{ $expenses->total() }} {{ Str::plural('expense', $expenses->total()) }})</p>
        @include('expenses._table', ['expenses' => $expenses])
        <div class="mt-3">{{ $expenses->links('pagination::bootstrap-5') }}</div>
    </div>
</div>
@endsection
