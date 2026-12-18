<?php

namespace App\Http\Middleware;

use App\Support\AuthToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsAuthenticated
{
    /**
     * Pastikan ada pengguna login. Untuk request API, jawab 401 JSON;
     * untuk request web, arahkan ke /login.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (AuthToken::userFromRequest($request) === null) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json(['error' => 'Unauthorized'], 401);
            }

            return redirect()->to('/login');
        }

        return $next($request);
    }
}
