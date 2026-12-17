<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StateController extends Controller
{
    /**
     * Ambil state pengguna (favorit, booking, chat, draf, dsb).
     */
    public function show(Request $request): JsonResponse
    {
        $email = $this->emailOf($request);

        if (! $email) {
            return response()->json(['email' => null, 'state' => (object) []]);
        }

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
        $email = $this->emailOf($request);

        if (! $email) {
            return response()->json(['error' => 'Email diperlukan'], 401);
        }

        $raw = DB::table('user_states')->where('email', $email)->value('state');
        $state = $raw ? json_decode($raw, true) : [];

        if (! is_array($state)) {
            $state = [];
        }

        $key = $request->input('key');

        if ($key) {
            $state[(string) $key] = $request->input('value');
        } elseif (is_array($request->input('state'))) {
            $state = array_merge($state, $request->input('state'));
        }

        DB::table('user_states')->updateOrInsert(
            ['email' => $email],
            ['state' => json_encode($state), 'updated_at' => now()]
        );

        return response()->json(['ok' => true, 'email' => $email]);
    }
}
