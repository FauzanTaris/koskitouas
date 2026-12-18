<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Property;
use App\Models\Review;
use App\Support\AuthToken;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class StatsController extends Controller
{
    /**
     * Label bulan pendek bahasa Indonesia (Jan..Des).
     */
    private const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    /**
     * Status booking yang dianggap sah (disetujui/selesai).
     */
    private const APPROVED_STATUSES = ['disetujui', 'selesai'];

    /**
     * Statistik pemilik kos. Semua angka dihitung dari properti dan
     * booking milik pemilik yang login (bukan angka global).
     */
    public function index(Request $request): JsonResponse
    {
        $user = AuthToken::userFromRequest($request);

        if ($user === null) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $properties = Property::query()->where('owner_email', $user->email)->get();
        $bookings = Booking::query()->whereIn('property_id', $properties->pluck('id'))->get();

        $totalRooms = (int) $properties->sum('total_rooms');
        $availableRooms = (int) $properties->sum('available_rooms');
        $occupancy = $totalRooms > 0
            ? (int) round(($totalRooms - $availableRooms) / $totalRooms * 100)
            : 0;

        $approved = $bookings->filter(fn (Booking $booking) => $this->isApproved($booking));

        return response()->json([
            'owner' => ['name' => $user->name, 'email' => $user->email],
            'propertyCount' => $properties->count(),
            'totalRooms' => $totalRooms,
            'availableRooms' => $availableRooms,
            'occupancy' => $occupancy,
            'bookingCount' => $bookings->count(),
            'pendingCount' => $bookings->filter(fn (Booking $booking) => $booking->status === 'Menunggu Konfirmasi')->count(),
            'revenue' => (int) $approved->sum(fn (Booking $booking) => (int) ($booking->payload['total'] ?? 0)),
            'revenueSeries' => $this->revenueSeries($bookings),
            'bookingSeries' => $this->bookingSeries($bookings),
            'occupancySeries' => $this->occupancySeries($properties, $approved),
        ]);
    }

    /**
     * Statistik publik beranda: seluruh angka dihitung dari database
     * (tabel properties dan reviews), bukan angka ketik manual.
     */
    public function home(): JsonResponse
    {
        $totals = Property::query()->selectRaw(
            'COUNT(*) as total,
             COALESCE(SUM(total_rooms), 0) as total_rooms,
             COALESCE(SUM(available_rooms), 0) as available_rooms,
             COALESCE(SUM(reviews), 0) as property_reviews,
             COALESCE(SUM(rating * reviews), 0) as rating_points'
        )->first();

        $propertyReviews = (int) ($totals->property_reviews ?? 0);
        $rating = $propertyReviews > 0
            ? round(((float) $totals->rating_points) / $propertyReviews, 1)
            : round((float) Property::query()->avg('rating'), 1);

        $totalRooms = (int) ($totals->total_rooms ?? 0);
        $availableRooms = (int) ($totals->available_rooms ?? 0);
        $occupancy = $totalRooms > 0
            ? (int) round(($totalRooms - $availableRooms) / $totalRooms * 100)
            : 0;

        return response()->json([
            'verifiedKos' => (int) ($totals->total ?? 0),
            'campusCount' => $this->campusCount(),
            'rating' => $rating,
            'totalReviews' => $propertyReviews + Review::count(),
            'totalRooms' => $totalRooms,
            'availableRooms' => $availableRooms,
            'occupancy' => $occupancy,
        ]);
    }

    /**
     * Jumlah kampus unik yang tercatat pada properti di database.
     */
    private function campusCount(): int
    {
        $campuses = [];

        foreach (Property::query()->pluck('campuses') as $value) {
            foreach (explode(',', (string) $value) as $campus) {
                $campus = trim($campus);

                if ($campus !== '') {
                    $campuses[$campus] = true;
                }
            }
        }

        return count($campuses);
    }

    /**
     * Pendapatan per bulan (12 bulan terakhir) dari booking yang disetujui.
     *
     * @return array<int, array{m: string, v: int}>
     */
    private function revenueSeries(Collection $bookings): array
    {
        $byMonth = [];

        foreach ($bookings as $booking) {
            if (! $this->isApproved($booking)) {
                continue;
            }

            $key = $booking->created_at->format('Y-m');
            $byMonth[$key] = ($byMonth[$key] ?? 0) + (int) ($booking->payload['total'] ?? 0);
        }

        return $this->monthlySeries($byMonth, 12);
    }

    /**
     * Jumlah pengajuan booking per bulan (12 bulan terakhir).
     *
     * @return array<int, array{m: string, v: int}>
     */
    private function bookingSeries(Collection $bookings): array
    {
        $byMonth = [];

        foreach ($bookings as $booking) {
            $key = $booking->created_at->format('Y-m');
            $byMonth[$key] = ($byMonth[$key] ?? 0) + 1;
        }

        return $this->monthlySeries($byMonth, 12);
    }

    /**
     * Okupansi per bulan (6 bulan terakhir) dari booking yang masih
     * berjalan pada bulan tersebut dibanding total kamar milik pemilik.
     *
     * @return array<int, array{m: string, v: int}>
     */
    private function occupancySeries(Collection $properties, Collection $approvedBookings): array
    {
        $totalRooms = (int) $properties->sum('total_rooms');
        $series = [];

        foreach ($this->lastMonths(6) as $month) {
            $occupancy = 0;

            if ($totalRooms > 0) {
                $start = $month->copy()->startOfMonth();
                $end = $month->copy()->endOfMonth();
                $occupied = 0;

                foreach ($approvedBookings as $booking) {
                    $payload = $booking->payload;

                    if (empty($payload['checkin'])) {
                        continue;
                    }

                    $checkin = Carbon::parse($payload['checkin']);
                    $checkout = $checkin->copy()->addMonths(
                        $this->periodMonths((string) ($payload['period'] ?? ''))
                    );

                    if ($checkin->lte($end) && $checkout->gt($start)) {
                        $occupied++;
                    }
                }

                $occupancy = min(100, (int) round($occupied / $totalRooms * 100));
            }

            $series[] = [
                'm' => self::MONTH_LABELS[(int) $month->format('m') - 1],
                'v' => $occupancy,
            ];
        }

        return $series;
    }

    /**
     * @param  array<string, int>  $byMonth
     * @return array<int, array{m: string, v: int}>
     */
    private function monthlySeries(array $byMonth, int $months): array
    {
        $series = [];

        foreach ($this->lastMonths($months) as $month) {
            $series[] = [
                'm' => self::MONTH_LABELS[(int) $month->format('m') - 1],
                'v' => $byMonth[$month->format('Y-m')] ?? 0,
            ];
        }

        return $series;
    }

    /**
     * Daftar bulan berjalan dalam urutan menaik.
     *
     * @return array<int, Carbon>
     */
    private function lastMonths(int $count): array
    {
        $months = [];
        $start = now()->startOfMonth();

        for ($i = $count - 1; $i >= 0; $i--) {
            $months[] = $start->copy()->subMonths($i);
        }

        return $months;
    }

    /**
     * Lama sewa payload dalam bulan.
     */
    private function periodMonths(string $period): int
    {
        if (str_contains($period, 'week')) {
            return 1;
        }

        if (str_contains($period, 'year')) {
            return 12;
        }

        if (preg_match('/(\d+)/', $period, $matches)) {
            return max(1, (int) $matches[1]);
        }

        return 1;
    }

    private function isApproved(Booking $booking): bool
    {
        return in_array(strtolower((string) $booking->status), self::APPROVED_STATUSES, true);
    }
}
