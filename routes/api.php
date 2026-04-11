<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TaskController;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'index']);

    Route::apiResource('tasks', TaskController::class);
    Route::patch('tasks/{id}/status', [TaskController::class, 'updateStatus']);
});

require __DIR__.'/auth.php';