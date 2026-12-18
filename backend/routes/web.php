<?php

use App\Models\Property;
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

// URL kanonis: /index.html dialihkan permanen ke / (tanpa .html).
Route::get('/index.html', function () {
    return redirect()->to('/', 301);
});

/**
 * Landing page SSR per kampus: kos di sekitar UNSRI di-render server
 * (HTML final berisi daftar kos dari database — tanpa JS), lengkap dengan
 * canonical dan structured data untuk mesin pencari.
 */
Route::get('/kos/dekat-unsri', function () {
    $properties = Property::query()
        ->where('campuses', 'like', '%unsri%')
        ->orderByDesc('rating')
        ->orderBy('price')
        ->get();

    return view('kos.dekat-unsri', [
        'properties' => $properties,
        'canonical' => 'http://195.88.211.25/~koskitob/kos/dekat-unsri',
    ]);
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
