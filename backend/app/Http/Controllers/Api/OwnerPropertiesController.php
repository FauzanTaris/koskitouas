<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Policies\PropertyPolicy;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OwnerPropertiesController extends Controller
{
    /**
     * Daftar properti milik pemilik yang login, di-scope ke owner_email.
     */
    public function index(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        $properties = Property::query()
            ->where('owner_email', $user->email)
            ->orderBy('name')
            ->get()
            ->map(fn (Property $property) => $property->payload)
            ->values();

        return response()->json([
            'total' => $properties->count(),
            'properties' => $properties,
        ]);
    }

    /**
     * Ubah properti milik sendiri. Pemilik lain (dan penyewa) mendapat 403.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $property = Property::find($id);

        if (! $property) {
            return response()->json(['error' => 'Properti tidak ditemukan'], 404);
        }

        $user = AuthToken::userFromRequest($request);
        $policy = new PropertyPolicy;

        if (! $policy->update($property, $user)) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $columns = ['name', 'price', 'address', 'district', 'city', 'description', 'total_rooms', 'available_rooms'];

        foreach ($columns as $column) {
            if (! $request->has($column)) {
                continue;
            }

            $value = $request->input($column);

            if (in_array($column, ['price', 'total_rooms', 'available_rooms'], true)
                && (! is_numeric($value) || (int) $value < 0)) {
                return response()->json(['error' => "{$column} tidak valid"], 422);
            }

            if (in_array($column, ['price', 'total_rooms', 'available_rooms'], true)) {
                $value = (int) $value;
            }

            $property->{$column} = $value;
        }

        // Sinkronkan payload (sumber tampilan katalog) agar tidak beda dengan kolom.
        $payload = is_array($property->payload) ? $property->payload : [];
        $map = [
            'name' => 'name',
            'price' => 'price',
            'address' => 'address',
            'district' => 'district',
            'city' => 'city',
            'description' => 'desc',
            'total_rooms' => 'totalRooms',
            'available_rooms' => 'availableRooms',
        ];

        foreach ($map as $column => $payloadKey) {
            if ($request->has($column)) {
                $payload[$payloadKey] = $property->{$column};
            }
        }

        $property->payload = $payload;
        $property->save();

        return response()->json(['ok' => true, 'property' => $property->payload]);
    }

    /**
     * Hapus properti milik sendiri. Pemilik lain (dan penyewa) mendapat 403.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $property = Property::find($id);

        if (! $property) {
            return response()->json(['error' => 'Properti tidak ditemukan'], 404);
        }

        $user = AuthToken::userFromRequest($request);
        $policy = new PropertyPolicy;

        if (! $policy->delete($property, $user)) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $property->delete();

        return response()->json(['ok' => true]);
    }
}
