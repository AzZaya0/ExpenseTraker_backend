@extends('layouts.app')
@section('title', 'Dashboard')

@section('content')
@php
    $budgetAmount = $budget ? (float) $budget->amount : null;
    $percent = $budgetAmount ? min(100, round($total / $budgetAmount * 100)) : 0;
    $over = $budgetAmount !== null && $total > $budgetAmount;
@endphp

<div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
    <div class="d-flex align-items-center gap-2">
        <a class="btn btn-outline-secondary btn-sm" href="{{ route('dashboard', ['month' => $prevMonth]) }}"><i class="bi bi-chevron-left"></i></a>
        <h1 class="h4 mb-0">{{ $monthLabel }}</h1>
        <a class="btn btn-outline-secondary btn-sm" href="{{ route('dashboard', ['month' => $nextMonth]) }}"><i class="bi bi-chevron-right"></i></a>
    </div>
    <a href="{{ route('expenses.create') }}" class="btn btn-primary"><i class="bi bi-plus-lg"></i> Add expense</a>
</div>

@if ($over)
    <div class="alert alert-danger"><i class="bi bi-exclamation-triangle"></i>
        You are <strong>£{{ number_format($total - $budgetAmount, 2) }}</strong> over your budget for {{ $monthLabel }}.
    </div>
@elseif ($budgetAmount && $percent >= 80)
    <div class="alert alert-warning"><i class="bi bi-exclamation-circle"></i>
        You have used {{ $percent }}% of your budget for {{ $monthLabel }}.
    </div>
@endif

<div class="row g-3 mb-4">
    <div class="col-md-4">
        <div class="card shadow-sm stat-card h-100"><div class="card-body">
            <div class="text-muted">Spent this month</div>
            <div class="value">£{{ number_format($total, 2) }}</div>
            <div class="small text-muted">{{ $count }} {{ Str::plural('expense', $count) }}</div>
        </div></div>
    </div>
    <div class="col-md-4">
        <div class="card shadow-sm stat-card h-100"><div class="card-body">
            <div class="text-muted">Budget</div>
            @if ($budgetAmount !== null)
                <div class="value">£{{ number_format($budgetAmount, 2) }}</div>
                <div class="progress mt-2" style="height: 8px">
                    <div class="progress-bar {{ $over ? 'bg-danger' : ($percent >= 80 ? 'bg-warning' : 'bg-success') }}" style="width: {{ $percent }}%"></div>
                </div>
            @else
                <div class="value text-muted">Not set</div>
            @endif
            <form method="POST" action="{{ route('budget.store') }}" class="input-group input-group-sm mt-3">
                @csrf
                <input type="hidden" name="month" value="{{ $month }}">
                <span class="input-group-text">£</span>
                <input type="number" step="0.01" min="0" name="amount" class="form-control" placeholder="Set budget" value="{{ $budgetAmount }}" required>
                <button class="btn btn-outline-primary">Save</button>
            </form>
        </div></div>
    </div>
    <div class="col-md-4">
        <div class="card shadow-sm stat-card h-100"><div class="card-body">
            <div class="text-muted">Remaining</div>
            @if ($budgetAmount !== null)
                <div class="value {{ $over ? 'text-danger' : 'text-success' }}">£{{ number_format($budgetAmount - $total, 2) }}</div>
            @else
                <div class="value text-muted">–</div>
            @endif
        </div></div>
    </div>
</div>

<div class="row g-3 mb-4">
    <div class="col-lg-5">
        <div class="card shadow-sm h-100"><div class="card-body">
            <h2 class="h6">Spending by category</h2>
            @if ($byCategory->isEmpty())
                <p class="text-muted mt-4 text-center">No expenses this month yet.</p>
            @else
                <canvas id="categoryChart" height="260"></canvas>
            @endif
        </div></div>
    </div>
    <div class="col-lg-7">
        <div class="card shadow-sm h-100"><div class="card-body">
            <h2 class="h6">Last 6 months</h2>
            <canvas id="monthlyChart" height="200"></canvas>
        </div></div>
    </div>
</div>

<div class="card shadow-sm">
    <div class="card-body">
        <div class="d-flex justify-content-between">
            <h2 class="h6">Recent expenses</h2>
            <a href="{{ route('expenses.index') }}" class="small">View all</a>
        </div>
        @include('expenses._table', ['expenses' => $recent])
    </div>
</div>
@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
<script>
    const colours = ['#0d6efd', '#20c997', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14', '#0dcaf0', '#6c757d'];
    const byCategory = @json($byCategory);
    const monthly = @json($monthly);

    if (document.getElementById('categoryChart')) {
        new Chart(document.getElementById('categoryChart'), {
            type: 'doughnut',
            data: {
                labels: byCategory.map(c => c.name),
                datasets: [{ data: byCategory.map(c => c.total), backgroundColor: colours }]
            },
            options: { plugins: { legend: { position: 'bottom' },
                tooltip: { callbacks: { label: ctx => ` ${ctx.label}: £${ctx.parsed.toFixed(2)}` } } } }
        });
    }

    new Chart(document.getElementById('monthlyChart'), {
        type: 'bar',
        data: {
            labels: monthly.map(m => m.label),
            datasets: [{ label: 'Total spent (£)', data: monthly.map(m => m.total), backgroundColor: '#0d6efd' }]
        },
        options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
</script>
@endpush
