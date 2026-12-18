<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Promo;
use Illuminate\Http\JsonResponse;

class PromosController extends Controller
{
    /**
     * Daftar promo yang masih berlaku. Promo nonaktif atau yang masa
     * berlakunya sudah lewat tidak pernah disertakan.
     */
    public function index(): JsonResponse
    {
        $promos = Promo::query()->active()->orderBy('expires_at')->get();

        return response()->json([
            'count' => $promos->count(),
            'promos' => $promos->map(fn (Promo $promo) => $promo->toApiArray())->values(),
        ]);
    }

    /**
     * Validasi satu kode promo di server: hanya kode aktif dan belum
     * lewat masa berlaku yang diterima.
     */
    public function show(Promo $promo): JsonResponse
    {
        if (! $promo->active || $promo->isExpired()) {
            return response()->json([
                'error' => 'Promo sudah tidak berlaku',
                'code' => $promo->code,
                'expiresAt' => $promo->expires_at?->toIso8601String(),
            ], 410);
        }

        return response()->json($promo->toApiArray());
    }
}
