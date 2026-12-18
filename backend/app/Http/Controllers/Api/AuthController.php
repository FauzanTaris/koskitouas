<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Daftar akun baru.
     */
    public function register(Request $request): JsonResponse
    {
        $email = strtolower((string) $request->input('email', ''));
        $password = (string) $request->input('password', '');

        if (! preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $email)) {
            return response()->json(['error' => 'Email tidak valid'], 400);
        }

        if (strlen($password) < 6) {
            return response()->json(['error' => 'Kata sandi minimal 6 karakter'], 400);
        }

        if (User::where('email', $email)->exists()) {
            return response()->json(['error' => 'Email sudah terdaftar'], 409);
        }

        $user = User::create([
            'uid' => 'u_'.bin2hex(random_bytes(6)),
            'name' => (string) ($request->input('name') ?: explode('@', $email)[0]),
            'email' => $email,
            'password' => $password,
        ]);

        // role selalu tenant; input "role" diabaikan (role tidak boleh diisi lewat mass assignment).
        $user->role = 'tenant';
        $user->save();

        $token = $this->issueToken($email);

        // Cookie sesi agar halaman web (owner) bisa dibuka tanpa header Bearer.
        return response()->json(['token' => $token, 'user' => $this->publicUser($user)], 201)
            ->withCookie(AuthToken::sessionCookie($request, $token));
    }

    /**
     * Masuk akun.
     */
    public function login(Request $request): JsonResponse
    {
        $email = strtolower((string) $request->input('email', ''));
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check((string) $request->input('password', ''), $user->password)) {
            return response()->json(['error' => 'Email atau kata sandi salah'], 401);
        }

        $token = $this->issueToken($user->email);

        // Cookie sesi: dipakai browser untuk navigasi halaman dan request API
        // tanpa header Authorization (lihat AuthToken::tokenFrom).
        return response()->json([
            'token' => $token,
            'user' => $this->publicUser($user),
        ])->withCookie(AuthToken::sessionCookie($request, $token));
    }

    /**
     * Profil pengguna sesuai token.
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->publicUser($this->userFromToken($request))]);
    }

    /**
     * Keluar akun (mencabut token).
     */
    public function logout(Request $request): JsonResponse
    {
        $token = $this->tokenFrom($request);

        if ($token !== '') {
            DB::table('auth_tokens')->where('token', $token)->delete();
        }

        return response()->json(['ok' => true])
            ->withCookie(AuthToken::expiredSessionCookie());
    }

    /**
     * Buat token acak dan simpan.
     */
    private function issueToken(string $email): string
    {
        $token = bin2hex(random_bytes(24));

        DB::table('auth_tokens')->insert([
            'token' => $token,
            'email' => $email,
            'created_at' => now(),
        ]);

        return $token;
    }
}
