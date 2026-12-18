<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Property;
use App\Models\Review;
use App\Support\AuthToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewsController extends Controller
{
    /**
     * Daftar ulasan, opsional disaring per properti.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Review::query()->orderByDesc('created_at');

        if ($propertyId = $request->query('propertyId')) {
            $query->where('property_id', $propertyId);
        }

        $reviews = $query->get()->map(fn (Review $review) => $review->toApiArray())->values();

        return response()->json([
            'total' => $reviews->count(),
            'reviews' => $reviews,
        ]);
    }

    /**
     * Tambah ulasan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $propertyId = (string) $request->input('propertyId', '');
        $text = (string) $request->input('text', '');

        if ($propertyId === '' || $text === '') {
            return response()->json(['error' => 'propertyId dan text wajib'], 400);
        }

        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if (! Property::find($propertyId)) {
            return response()->json(['error' => 'Property tidak ditemukan'], 404);
        }

        // Hanya booking berstatus sah (disetujui/selesai) yang boleh mengulas.
        $reviewableStatuses = ['disetujui', 'selesai', 'confirmed', 'completed', 'approved'];

        $hasValidBooking = Booking::where('email', $user->email)
            ->where('property_id', $propertyId)
            ->get()
            ->contains(fn (Booking $booking) => in_array(
                strtolower((string) $booking->status),
                $reviewableStatuses,
                true
            ));

        if (! $hasValidBooking) {
            return response()->json(['error' => 'Booking belum disetujui sehingga belum bisa diulas'], 403);
        }

        $alreadyReviewed = Review::where('property_id', $propertyId)
            ->where('email', $user->email)
            ->exists();

        if ($alreadyReviewed) {
            return response()->json(['error' => 'Sekarang sudah ada ulasan untuk kos ini'], 409);
        }

        $email = $user->email;
        $author = (string) ($request->input('author') ?: ($email ? explode('@', $email)[0] : 'Penghuni'));

        $review = Review::create([
            'id' => 'R'.bin2hex(random_bytes(5)),
            'property_id' => $propertyId,
            'author' => $author,
            'email' => $email,
            'rating' => max(1, min(5, (int) ($request->input('rating') ?: 5))),
            'text' => mb_substr($text, 0, 2000),
            'created_at' => now(),
        ]);

        return response()->json($review->toApiArray(), 201);
    }
}
