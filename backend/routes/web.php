<?php

use Illuminate\Support\Facades\Route;

/**
 * Halaman statis situs KosKito. Berkas HTML disajikan langsung dari folder
 * public sehingga tautan bersih seperti /login tetap berfungsi di shared hosting.
 *
 * Halaman owner dan owner-dashboard kini dilindungi middleware role:owner
 * supaya pemeriksaan role ada di server, bukan hanya di JavaScript.
 */
$publicPages = [
    'booking',
    'bookings',
    'chat',
    'dashboard',
    'favorites',
    'forgot',
    'help',
    'index',
    'login',
    'privacy',
    'property',
    'register',
    'role',
    'search',
    'settings',
    'terms',
    'verifikasi',
];

Route::get('/', function () {
    $file = public_path('index.html');

    abort_unless(is_file($file), 404);

    return response()->file($file);
});

foreach ($publicPages as $page) {
    Route::get('/'.$page, function () use ($page) {
        $file = public_path($page.'.html');

        abort_unless(is_file($file), 404);

        return response()->file($file);
    });
}

// Halaman owner: hanya akun dengan role owner.
foreach (['owner', 'owner-dashboard'] as $page) {
    Route::get('/'.$page, function () use ($page) {
        $file = public_path($page.'.html');

        abort_unless(is_file($file), 404);

        return response()->file($file);
    })->middleware('role:owner');
}
