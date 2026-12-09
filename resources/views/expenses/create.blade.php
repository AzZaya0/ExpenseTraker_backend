@extends('layouts.app')
@section('title', 'Add expense')

@section('content')
<div class="row justify-content-center">
    <div class="col-lg-6">
        <h1 class="h4 mb-3">Add expense</h1>
        <div class="card shadow-sm"><div class="card-body">
            <form method="POST" action="{{ route('expenses.store') }}">
                @include('expenses._form')
            </form>
        </div></div>
    </div>
</div>
@endsection
