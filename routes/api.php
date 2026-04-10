<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'index']);
});

require __DIR__.'/auth.php';