<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingsController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\OwnerPropertiesController;
use App\Http\Controllers\Api\PromosController;
use App\Http\Controllers\Api\PropertiesController;
use App\Http\Controllers\Api\ReviewsController;
use App\Http\Controllers\Api\StateController;
use App\Http\Controllers\Api\StatsController;
use Illuminate\Support\Facades\Route;

// Publik: health, properti (daftar & detail), register, login, daftar review (index),
// statistik beranda, dan promo yang masih berlaku.
Route::get('/health', HealthController::class);

Route::get('/properties', [PropertiesController::class, 'index']);
Route::get('/properties/{id}', [PropertiesController::class, 'show']);

Route::get('/home-stats', [StatsController::class, 'home']);

Route::get('/promos', [PromosController::class, 'index']);
Route::get('/promos/{promo}', [PromosController::class, 'show']);

Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::get('/reviews', [ReviewsController::class, 'index']);

// Login wajib: me, logout, state, bookings, buat review (POST /reviews).
Route::middleware('auth')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/state', [StateController::class, 'show']);
    Route::put('/state', [StateController::class, 'update']);

    Route::get('/bookings', [BookingsController::class, 'index']);
    Route::post('/bookings', [BookingsController::class, 'store']);

    Route::post('/reviews', [ReviewsController::class, 'store']);
});

// Hanya pemilik (role:owner): statistik terscope dan data milik sendiri.
Route::middleware('role:owner')->group(function () {
    Route::get('/stats', [StatsController::class, 'index']);

    Route::get('/owner/properties', [OwnerPropertiesController::class, 'index']);
    Route::put('/owner/properties/{id}', [OwnerPropertiesController::class, 'update']);
    Route::delete('/owner/properties/{id}', [OwnerPropertiesController::class, 'destroy']);

    Route::get('/owner/bookings', [BookingsController::class, 'ownerIndex']);
    Route::put('/bookings/{id}/status', [BookingsController::class, 'updateStatus']);
});
