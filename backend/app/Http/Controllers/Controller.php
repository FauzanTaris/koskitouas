<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

abstract class Controller
{
    /**
     * Token Bearer dari header Authorization.
     */
    protected function tokenFrom(Request $request): string
    {
        $header = (string) $request->header('Authorization', '');

        if (preg_match('/^Bearer\s+(.+)$/i', $header, $matches)) {
            return $matches[1];
        }

        return '';
    }

    /**
     * Pengguna yang cocok dengan token, atau null.
     */
    protected function userFromToken(Request $request): ?User
    {
        $token = $this->tokenFrom($request);

        if ($token === '') {
            return null;
        }

        $email = DB::table('auth_tokens')->where('token', $token)->value('email');

        return $email ? User::where('email', $email)->first() : null;
    }

    /**
     * Email pengguna: dari token lebih dulu, lalu dari body/query.
     */
    protected function emailOf(Request $request): ?string
    {
        $user = $this->userFromToken($request);

        if ($user) {
            return $user->email;
        }

        $email = strtolower((string) ($request->input('email') ?? $request->query('email', '')));

        return $email !== '' ? $email : null;
    }

    /**
     * Bentuk pengguna publik sesuai kontrak API KosKito.
     *
     * @return array<string, mixed>|null
     */
    protected function publicUser(?User $user): ?array
    {
        if (! $user) {
            return null;
        }

        return [
            'id' => $user->uid ?? (string) $user->id,
            'email' => $user->email,
            'name' => $user->name,
            'role' => $user->role,
            'createdAt' => $user->created_at?->utc()->format('Y-m-d\TH:i:s.v\Z'),
        ];
    }
}
