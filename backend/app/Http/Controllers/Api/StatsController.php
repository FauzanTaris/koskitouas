<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    /**
     * Statistik pemilik kos.
     */
    public function index(): JsonResponse
    {
        $raw = DB::table('app_settings')->where('key', 'stats')->value('value');
        $stats = $raw ? json_decode($raw, true) : [];

        return response()->json(is_array($stats) ? (object) $stats : (object) []);
    }
}
