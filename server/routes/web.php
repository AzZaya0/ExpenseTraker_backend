<?php

use Illuminate\Support\Facades\Route;

// The UI lives in the separate React client (../client). This server only exposes the JSON API under /api.
Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'api' => url('/api'),
]));
