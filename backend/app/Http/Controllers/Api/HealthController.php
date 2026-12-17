<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    /**
     * Status layanan KosKito.
     */
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'ok' => true,
            'service' => 'koskito',
            'version' => 1,
            'properties' => Property::count(),
            'users' => User::count(),
            'reviews' => Review::count(),
            'time' => now()->utc()->format('Y-m-d\TH:i:s.v\Z'),
        ]);
    }
}
