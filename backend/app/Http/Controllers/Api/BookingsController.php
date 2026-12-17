<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingsController extends Controller
{
    /**
     * Daftar pengajuan sewa (milik pengguna dan permintaan masuk).
     */
    public function index(Request $request): JsonResponse
    {
        $email = $this->emailOf($request);

        $bookings = Booking::query()
            ->orderByDesc('created_at')
            ->get()
            ->filter(function (Booking $booking) use ($email) {
                $owner = $booking->payload['email'] ?? null;

                return ! $email || ! $owner || $owner === $email;
            })
            ->map(fn (Booking $booking) => (object) $booking->payload)
            ->values();

        return response()->json([
            'total' => $bookings->count(),
            'bookings' => $bookings,
        ]);
    }

    /**
     * Buat pengajuan sewa baru.
     */
    public function store(Request $request): JsonResponse
    {
        $payload = $request->all();
        $email = $this->emailOf($request);
        $status = (string) ($request->input('status') ?: 'Menunggu Konfirmasi');

        $used = Booking::pluck('id')->all();
        $sequence = 2000 + count($used) + 1;

        do {
            $id = 'BK'.$sequence;
            $sequence++;
        } while (in_array($id, $used, true));

        $payload['id'] = $id;
        $payload['createdAt'] = now()->utc()->format('Y-m-d\TH:i:s.v\Z');
        $payload['email'] = $email;
        $payload['status'] = $status;

        Booking::create([
            'id' => $id,
            'property_id' => $request->input('propertyId', $request->input('property_id')),
            'room_id' => $request->input('roomId', $request->input('room_id')),
            'email' => $email,
            'status' => $status,
            'source' => 'user',
            'payload' => $payload,
            'created_at' => now(),
        ]);

        return response()->json((object) $payload, 201);
    }
}
