<?php

namespace App\Http\Middleware;

use App\Support\AuthToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Pastikan pengguna login memiliki salah satu role yang diberikan
     * (misal: "owner"). Role lain mendapat 403.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json(['error' => 'Unauthorized'], 401);
            }

            return redirect()->to('/login');
        }

        if (! in_array($user->role, $roles, true)) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json(['error' => 'Forbidden'], 403);
            }

            abort(403);
        }

        return $next($request);
    }
}
