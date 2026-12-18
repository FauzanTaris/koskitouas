<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Policies\PropertyPolicy;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PropertiesController extends Controller
{
    /**
     * Daftar properti dengan filter kota, kampus, harga, pencarian, dan urutan.
     */
    public function index(Request $request): JsonResponse
    {
        // Katalog publik: tidak di-scope per pemilik. Daftar milik pemilik
        // tersedia di GET /api/owner/properties (role:owner).
        $query = Property::query();

        if ($city = $request->query('city')) {
            $query->where('city', $city);
        }

        if ($district = $request->query('district')) {
            $query->where('district', $district);
        }

        if ($campus = $request->query('campus')) {
            $query->where('campuses', 'like', '%'.$campus.'%');
        }

        if ($search = $request->query('q')) {
            $like = '%'.$search.'%';
            $query->where(function ($builder) use ($like) {
                $builder->where('name', 'like', $like)
                    ->orWhere('address', 'like', $like)
                    ->orWhere('district', 'like', $like)
                    ->orWhere('city', 'like', $like)
                    ->orWhere('description', 'like', $like);
            });
        }

        if ($min = $request->query('min')) {
            $query->where('price', '>=', (int) $min);
        }

        if ($max = $request->query('max')) {
            $query->where('price', '<=', (int) $max);
        }

        $sort = $request->query('sort');

        if ($sort === 'rating') {
            $query->orderByDesc('rating');
        } elseif ($sort === 'price-asc') {
            $query->orderBy('price');
        } elseif ($sort === 'price-desc') {
            $query->orderByDesc('price');
        }

        $properties = $query->get()->map(fn (Property $property) => $property->payload)->values();

        return response()->json([
            'total' => $properties->count(),
            'properties' => $properties,
        ]);
    }

    /**
     * Detail satu properti.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $property = Property::find($id);

        if (! $property) {
            return response()->json(['error' => 'Properti tidak ditemukan'], 404);
        }

        $user = AuthToken::userFromRequest($request);
        $policy = new PropertyPolicy;

        if (! $policy->view($property, $user)) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        return response()->json($property->payload);
    }
}
