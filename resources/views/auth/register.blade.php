@extends('layouts.app')
@section('title', 'Register')

@section('content')
<div class="row justify-content-center">
    <div class="col-md-5">
        <h1 class="h3 text-center mb-4"><i class="bi bi-wallet2 text-primary"></i> Expense Tracker</h1>
        <div class="card shadow-sm">
            <div class="card-body p-4">
                <h2 class="h5 mb-3">Create an account</h2>
                <form method="POST" action="{{ route('register') }}">
                    @csrf
                    <div class="mb-3">
                        <label class="form-label" for="name">Name</label>
                        <input id="name" name="name" value="{{ old('name') }}" required autofocus
                               class="form-control @error('name') is-invalid @enderror">
                        @error('name') <div class="invalid-feedback">{{ $message }}</div> @enderror
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="email">Email</label>
                        <input id="email" type="email" name="email" value="{{ old('email') }}" required
                               class="form-control @error('email') is-invalid @enderror">
                        @error('email') <div class="invalid-feedback">{{ $message }}</div> @enderror
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="password">Password <small class="text-muted">(min 8 characters)</small></label>
                        <input id="password" type="password" name="password" required
                               class="form-control @error('password') is-invalid @enderror">
                        @error('password') <div class="invalid-feedback">{{ $message }}</div> @enderror
                    </div>
                    <div class="mb-3">
                        <label class="form-label" for="password_confirmation">Confirm password</label>
                        <input id="password_confirmation" type="password" name="password_confirmation" required class="form-control">
                    </div>
                    <button class="btn btn-primary w-100">Register</button>
                </form>
            </div>
        </div>
        <p class="text-center mt-3">Already registered? <a href="{{ route('login') }}">Log in</a></p>
    </div>
</div>
@endsection
