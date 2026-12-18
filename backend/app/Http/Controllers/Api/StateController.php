<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StateController extends Controller
{
    /**
     * Kunci state yang tidak boleh ditulis lewat API: identitas akun
     * (role, email, data user) dan data booking siapa pun.
     */
    private const BLOCKED_KEYS = ['role', 'email', 'password', 'rk_user', 'rk_bookings'];

    /**
     * Ambil state pengguna (favorit, booking, chat, draf, dsb).
     */
    public function show(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['email' => null, 'state' => (object) []], 401);
        }

        $email = $user->email;

        $raw = DB::table('user_states')->where('email', $email)->value('state');
        $state = $raw ? json_decode($raw, true) : [];

        return response()->json([
            'email' => $email,
            'state' => is_array($state) && $state !== [] ? $state : (object) [],
        ]);
    }

    /**
     * Simpan sebagian atau seluruh state pengguna.
     */
    public function update(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $email = $user->email;

        $raw = DB::table('user_states')->where('email', $email)->value('state');
        $state = $raw ? json_decode($raw, true) : [];

        if (! is_array($state)) {
            $state = [];
        }

        $key = $request->input('key');

        if ($key) {
            $key = (string) $key;

            if (! in_array($key, self::BLOCKED_KEYS, true)) {
                $state[$key] = $request->input('value');
            }
        } elseif (is_array($request->input('state'))) {
            foreach ($request->input('state') as $stateKey => $value) {
                if (in_array((string) $stateKey, self::BLOCKED_KEYS, true)) {
                    continue;
                }

                $state[(string) $stateKey] = $value;
            }
        }

        DB::table('user_states')->updateOrInsert(
            ['email' => $email],
            ['state' => json_encode($state), 'updated_at' => now()]
        );

        return response()->json(['ok' => true, 'email' => $email]);
    }
}
