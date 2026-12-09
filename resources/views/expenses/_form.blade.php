@csrf
<div class="mb-3">
    <label class="form-label" for="title">Title</label>
    <input id="title" name="title" value="{{ old('title', $expense->title) }}" required maxlength="100"
           class="form-control @error('title') is-invalid @enderror" placeholder="e.g. Weekly shop">
    @error('title') <div class="invalid-feedback">{{ $message }}</div> @enderror
</div>
<div class="row">
    <div class="col-md-6 mb-3">
        <label class="form-label" for="amount">Amount</label>
        <div class="input-group has-validation">
            <span class="input-group-text">£</span>
            <input id="amount" type="number" step="0.01" min="0.01" name="amount" value="{{ old('amount', $expense->amount) }}" required
                   class="form-control @error('amount') is-invalid @enderror">
            @error('amount') <div class="invalid-feedback">{{ $message }}</div> @enderror
        </div>
    </div>
    <div class="col-md-6 mb-3">
        <label class="form-label" for="spent_on">Date</label>
        <input id="spent_on" type="date" name="spent_on" max="{{ now()->toDateString() }}"
               value="{{ old('spent_on', $expense->spent_on?->format('Y-m-d')) }}" required
               class="form-control @error('spent_on') is-invalid @enderror">
        @error('spent_on') <div class="invalid-feedback">{{ $message }}</div> @enderror
    </div>
</div>
<div class="mb-3">
    <label class="form-label" for="category_id">Category</label>
    <select id="category_id" name="category_id" class="form-select @error('category_id') is-invalid @enderror">
        <option value="">Uncategorised</option>
        @foreach ($categories as $category)
            <option value="{{ $category->id }}" @selected(old('category_id', $expense->category_id) == $category->id)>{{ $category->name }}</option>
        @endforeach
    </select>
    @error('category_id') <div class="invalid-feedback">{{ $message }}</div> @enderror
</div>
<div class="mb-3">
    <label class="form-label" for="notes">Notes <small class="text-muted">(optional)</small></label>
    <textarea id="notes" name="notes" rows="3" maxlength="1000" class="form-control @error('notes') is-invalid @enderror">{{ old('notes', $expense->notes) }}</textarea>
    @error('notes') <div class="invalid-feedback">{{ $message }}</div> @enderror
</div>
<div class="d-flex gap-2">
    <button class="btn btn-primary">Save</button>
    <a href="{{ route('expenses.index') }}" class="btn btn-outline-secondary">Cancel</a>
</div>
