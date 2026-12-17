<?php

use Illuminate\Support\Facades\Route;

/**
 * Halaman statis situs KosKito. Berkas HTML disajikan langsung dari folder
 * public sehingga tautan bersih seperti /login tetap berfungsi di shared hosting.
 */
$pages = [
    'booking',
    'bookings',
    'chat',
    'dashboard',
    'favorites',
    'forgot',
    'help',
    'index',
    'login',
    'owner-dashboard',
    'owner',
    'privacy',
    'property',
    'register',
    'role',
    'search',
    'settings',
    'terms',
];

Route::get('/', function () {
    $file = public_path('index.html');

    abort_unless(is_file($file), 404);

    return response()->file($file);
});

foreach ($pages as $page) {
    Route::get('/'.$page, function () use ($page) {
        $file = public_path($page.'.html');

        abort_unless(is_file($file), 404);

        return response()->file($file);
    });
}
