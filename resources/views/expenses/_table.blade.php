@if ($expenses->isEmpty())
    <p class="text-muted text-center my-4">No expenses found. <a href="{{ route('expenses.create') }}">Add one</a>.</p>
@else
<div class="table-responsive">
    <table class="table table-hover mb-0">
        <thead>
            <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th class="text-end">Amount</th>
                <th class="text-end">Actions</th>
            </tr>
        </thead>
        <tbody>
        @foreach ($expenses as $expense)
            <tr>
                <td>{{ $expense->spent_on->format('d M Y') }}</td>
                <td>
                    {{ $expense->title }}
                    @if ($expense->notes)
                        <div class="small text-muted">{{ Str::limit($expense->notes, 60) }}</div>
                    @endif
                </td>
                <td><span class="badge text-bg-light border">{{ $expense->category?->name ?? 'Uncategorised' }}</span></td>
                <td class="text-end fw-semibold">£{{ number_format($expense->amount, 2) }}</td>
                <td class="text-end text-nowrap">
                    <a href="{{ route('expenses.edit', $expense) }}" class="btn btn-sm btn-outline-secondary" title="Edit"><i class="bi bi-pencil"></i></a>
                    <form method="POST" action="{{ route('expenses.destroy', $expense) }}" class="d-inline"
                          onsubmit="return confirm('Delete this expense?')">
                        @csrf @method('DELETE')
                        <button class="btn btn-sm btn-outline-danger" title="Delete"><i class="bi bi-trash"></i></button>
                    </form>
                </td>
            </tr>
        @endforeach
        </tbody>
    </table>
</div>
@endif
