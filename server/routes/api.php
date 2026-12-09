<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExpenseController;
use Illuminate\Support\Facades\Route;

// All routes here are prefixed with /api and return JSON.

Route::post('/register', [AuthController::class, 'register']);
// Max 5 login attempts per minute to slow down password guessing
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Routes that need a valid Bearer token (Laravel Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user', [AuthController::class, 'updateProfile']);
    Route::put('/user/password', [AuthController::class, 'updatePassword']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/expenses/export', [ExpenseController::class, 'export']);
    Route::apiResource('expenses', ExpenseController::class);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

    Route::put('/budget', [BudgetController::class, 'store']);
});
