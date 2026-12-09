@extends('layouts.app')
@section('title', 'Log in')

@section('content')
<div class="row justify-content-center">
    <div class="col-md-5">
        <h1 class="h3 text-center mb-4"><i class="bi bi-wallet2 text-primary"></i> Expense Tracker</h1>
        <div class="card shadow-sm">
            <div class="card-body p-4">
                <h2 class="h5 mb-3">Log in</h2>
                <form method="POST" action="{{ route('login') }}">
                    @csrf
                    <div class="mb-3">
                        <label class="form-label" for="email">Email</label>
                        <input id="email" type="email" name="email" value="{{ old('email') }}" required autofocus
                               class="form-control @error('email') is-invalid @enderror">
                        @error('email') <div class="invalid-feedback">{{ $message }}</div> @enderror
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="password">Password</label>
                        <input id="password" type="password" name="password" required class="form-control">
                    </div>
                    <div class="form-check mb-3">
                        <input class="form-check-input" type="checkbox" name="remember" id="remember">
                        <label class="form-check-label" for="remember">Remember me</label>
                    </div>
                    <button class="btn btn-primary w-100">Log in</button>
                </form>
            </div>
        </div>
        <p class="text-center mt-3">No account? <a href="{{ route('register') }}">Register</a></p>
    </div>
</div>
@endsection
