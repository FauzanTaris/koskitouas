<?php

/* Router untuk PHP built-in server (cadangan bila `artisan serve` gagal).
   File statis dilayani langsung; sisanya jatuh ke Laravel (public/index.php). */

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// /index.html dipermanenkan ke / (URL kanonis) sebelum file statis dilayani.
if ($uri === '/index.html') {
    header('Location: /', true, 301);
    exit;
}

if ($uri !== '/' && file_exists(__DIR__.'/public'.$uri) && ! is_dir(__DIR__.'/public'.$uri)) {
    return false;
}

require __DIR__.'/public/index.php';
