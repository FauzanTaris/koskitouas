<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Property;
use App\Policies\BookingPolicy;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingsController extends Controller
{
    /**
     * Daftar pengajuan sewa, dibatasi per user:
     * - tenant hanya booking atas namanya sendiri;
     * - pemilik hanya booking di kos miliknya.
     */
    public function index(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $query = Booking::query();

        if ($user->role === 'tenant') {
            $query->where('email', $user->email);
        } else {
            $query->whereHas('property', function ($p) use ($user) {
                $p->where('owner_email', $user->email);
            });
        }

        $bookings = $query->orderByDesc('created_at')->get()
            ->map(fn (Booking $booking) => (object) $booking->payload)
            ->values();

        return response()->json([
            'total' => $bookings->count(),
            'bookings' => $bookings,
        ]);
    }

    /**
     * Daftar pengajuan sewa untuk pemilik (role:owner): hanya booking
     * di properti milik pemilik yang login.
     */
    public function ownerIndex(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $bookings = Booking::query()
            ->whereHas('property', function ($query) use ($user) {
                $query->where('owner_email', $user->email);
            })
            ->orderByDesc('created_at')->get()
            ->map(fn (Booking $booking) => (object) $booking->payload)
            ->values();

        return response()->json([
            'total' => $bookings->count(),
            'bookings' => $bookings,
        ]);
    }

    /**
     * Buat pengajuan sewa baru. Penyewa hanya boleh membuat
     * booking atas namanya sendiri (email dari token).
     */
    public function store(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $propertyId = (string) ($request->input('propertyId', $request->input('property_id', '')));

        if ($propertyId === '' || ! Property::find($propertyId)) {
            return response()->json(['error' => 'Property tidak ditemukan'], 404);
        }

        $payload = $request->all();

        // Status ditentukan server: pengajuan baru selalu "Menunggu Konfirmasi".
        // Hanya booking yang disetujui pemilik yang bisa diulas (lihat ReviewsController).
        $status = 'Menunggu Konfirmasi';

        $used = Booking::pluck('id')->all();
        $sequence = 2000 + count($used) + 1;

        do {
            $id = 'BK'.$sequence;
            $sequence++;
        } while (in_array($id, $used, true));

        $payload['id'] = $id;
        $payload['createdAt'] = now()->utc()->format('Y-m-d\TH:i:s.v\Z');
        $payload['email'] = $user->email;
        $payload['status'] = $status;

        Booking::create([
            'id' => $id,
            'property_id' => $propertyId,
            'room_id' => $request->input('roomId', $request->input('room_id')),
            'email' => $user->email,
            'status' => $status,
            'source' => 'user',
            'payload' => $payload,
            'created_at' => now(),
        ]);

        return response()->json((object) $payload, 201);
    }

    /**
     * Setujui/tolak pengajuan sewa (BL-01): PUT /api/bookings/{id}/status.
     *
     * - Hanya role:owner (middleware) DAN pemilik kos pemegang booking
     *   (BookingPolicy::update); pemilik lain/penyewa mendapat 403.
     * - Nilai status hanya "Disetujui" atau "Ditolak" (422 selain itu).
     * - Perubahan disimpan ke kolom status DAN payload, sehingga bertahan
     *   setelah halaman dimuat ulang.
     */
    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $booking = Booking::find($id);

        if (! $booking) {
            return response()->json(['error' => 'Booking tidak ditemukan'], 404);
        }

        $user = AuthToken::userFromRequest($request);
        $policy = new BookingPolicy;

        if (! $policy->update($booking, $user)) {
            return response()->json(['error' => 'Forbidden'], 403);
        }

        $status = (string) $request->input('status', '');

        if (! in_array($status, ['Disetujui', 'Ditolak'], true)) {
            return response()->json(['error' => 'Status hanya boleh "Disetujui" atau "Ditolak"'], 422);
        }

        $booking->status = $status;

        $payload = is_array($booking->payload) ? $booking->payload : [];
        $payload['status'] = $status;
        $booking->payload = $payload;

        $booking->save();

        return response()->json(['ok' => true, 'booking' => (object) $payload]);
    }
}
