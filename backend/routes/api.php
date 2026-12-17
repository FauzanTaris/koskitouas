<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingsController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\PropertiesController;
use App\Http\Controllers\Api\ReviewsController;
use App\Http\Controllers\Api\StateController;
use App\Http\Controllers\Api\StatsController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::get('/properties', [PropertiesController::class, 'index']);
Route::get('/properties/{id}', [PropertiesController::class, 'show']);

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/auth/me', [AuthController::class, 'me']);
Route::post('/auth/logout', [AuthController::class, 'logout']);

Route::get('/state', [StateController::class, 'show']);
Route::put('/state', [StateController::class, 'update']);

Route::get('/reviews', [ReviewsController::class, 'index']);
Route::post('/reviews', [ReviewsController::class, 'store']);

Route::get('/stats', [StatsController::class, 'index']);

Route::get('/bookings', [BookingsController::class, 'index']);
Route::post('/bookings', [BookingsController::class, 'store']);
