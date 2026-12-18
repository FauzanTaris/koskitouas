<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Cookie;

class AuthToken
{
    /**
     * Cookie sesi untuk navigasi halaman web tanpa header Bearer.
     * Cookie sengaja dikecualikan dari enkripsi cookie supaya nilainya
     * identik di endpoint API (tanpa middleware cookie) dan halaman web.
     */
    public const COOKIE_NAME = 'koskito_token';

    /**
     * Umur cookie sesi dalam menit (7 hari).
     */
    public const COOKIE_MINUTES = 10080;

    /**
     * Ambil token dari header Authorization (format Bearer ...),
     * lalu dari cookie sesi bila header tidak ada.
     */
    public static function tokenFrom(Request $request): string
    {
        $header = (string) $request->header('Authorization', '');

        if (preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
            return $matches[1];
        }

        return (string) $request->cookie(self::COOKIE_NAME, '');
    }

    /**
     * Pengguna yang login berdasarkan token (header atau cookie), atau null.
     */
    public static function userFromRequest(Request $request): ?User
    {
        $token = self::tokenFrom($request);

        if ($token === '') {
            return null;
        }

        $email = DB::table('auth_tokens')->where('token', $token)->value('email');

        if ($email === null) {
            return null;
        }

        return User::where('email', $email)->first();
    }

    /**
     * Cookie sesi yang dikirim bersama respons login/register.
     */
    public static function sessionCookie(Request $request, string $token): Cookie
    {
        return cookie(
            self::COOKIE_NAME,
            $token,
            self::COOKIE_MINUTES,
            '/',
            null,
            $request->isSecure(),
            true,
            false,
            'lax'
        );
    }

    /**
     * Cookie kedaluwarsa untuk mencabut sesi saat logout.
     */
    public static function expiredSessionCookie(): Cookie
    {
        return cookie(self::COOKIE_NAME, '', -60, '/', null, null, true, false, 'lax');
    }
}
