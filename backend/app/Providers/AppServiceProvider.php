<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Routing\RouteCollection;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Batas login memakai kunci email digabung IP, bukan IP saja,
        // sehingga satu IP masih bisa memakai beberapa akun dan
        // pembatasan tidak jatuh ke semua pengguna di IP yang sama.
        RateLimiter::for('login', function (Request $request) {
            $email = strtolower((string) $request->input('email', ''));

            return Limit::perMinute(5)->by($email.'|'.$request->ip());
        });

        if (app()->environment('production')) {
            $router = $this->app->make('router');
            $kept = new RouteCollection;

            foreach ($router->getRoutes() as $route) {
                if ($route->uri() !== '_boost/browser-logs') {
                    $kept->add($route);
                }
            }

            $router->setRoutes($kept);
        }
    }
}
