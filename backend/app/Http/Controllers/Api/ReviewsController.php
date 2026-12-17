<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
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

        $email = $this->emailOf($request);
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
