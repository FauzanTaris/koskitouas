<?php

namespace Tests\Feature;

use App\Models\Booking;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OwnerStatsScopeTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Owner A: memiliki 4 kos demo dan beberapa booking.
     */
    private const OWNER_A = 'pemilik@koskito.demo';

    /**
     * Owner B: akun demo pemilik tanpa properti.
     */
    private const OWNER_B = 'pemilih@koskito.demo';

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    /**
     * Login dan ambil token Bearer.
     */
    private function tokenFor(string $email): string
    {
        return $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => 'demo1234',
        ])->assertOk()->json('token');
    }

    public function test_stats_are_scoped_per_owner(): void
    {
        $headersA = ['Authorization' => 'Bearer '.$this->tokenFor(self::OWNER_A)];
        $headersB = ['Authorization' => 'Bearer '.$this->tokenFor(self::OWNER_B)];

        $statsA = $this->getJson('/api/stats', $headersA)->assertOk()->json();
        $statsB = $this->getJson('/api/stats', $headersB)->assertOk()->json();

        // Owner A: 4 kos miliknya, booking di kos tersebut saja.
        $this->assertSame(self::OWNER_A, $statsA['owner']['email']);
        $this->assertSame(4, $statsA['propertyCount']);
        $this->assertSame(6, $statsA['bookingCount']);

        // Owner B: tidak punya kos -> angka sama sekali berbeda,
        // bukan salinan angka global.
        $this->assertSame(self::OWNER_B, $statsB['owner']['email']);
        $this->assertSame(0, $statsB['propertyCount']);
        $this->assertSame(0, $statsB['bookingCount']);
        $this->assertSame(0, $statsB['revenue']);

        $this->assertNotSame($statsA['propertyCount'], $statsB['propertyCount']);
        $this->assertNotSame($statsA['bookingCount'], $statsB['bookingCount']);
        $this->assertGreaterThan($statsB['revenue'], $statsA['revenue']);
    }

    public function test_owner_revenue_is_summed_from_own_approved_bookings(): void
    {
        $headersA = ['Authorization' => 'Bearer '.$this->tokenFor(self::OWNER_A)];
        $statsA = $this->getJson('/api/stats', $headersA)->assertOk()->json();

        $ownedIds = ['premium-residence', 'sudirman-suites', 'dago-terrace', 'harmoni-residence'];

        $expected = (int) Booking::whereIn('property_id', $ownedIds)
            ->get()
            ->filter(fn (Booking $booking) => in_array(
                strtolower((string) $booking->status),
                ['disetujui', 'selesai'],
                true
            ))
            ->sum(fn (Booking $booking) => (int) ($booking->payload['total'] ?? 0));

        // Pendapatan owner A = jumlah booking disetujui di kos miliknya saja.
        $this->assertGreaterThan(0, $expected);
        $this->assertSame($expected, $statsA['revenue']);

        // Total pendapatan seluruh database lebih besar -> membuktikan
        // angka owner A memang terscope, bukan total global.
        $global = (int) Booking::query()
            ->get()
            ->filter(fn (Booking $booking) => in_array(
                strtolower((string) $booking->status),
                ['disetujui', 'selesai'],
                true
            ))
            ->sum(fn (Booking $booking) => (int) ($booking->payload['total'] ?? 0));

        $this->assertGreaterThan($statsA['revenue'], $global);
    }

    public function test_stats_require_owner_role(): void
    {
        $tenant = $this->postJson('/api/auth/login', [
            'email' => 'pencari@koskito.demo',
            'password' => 'demo1234',
        ])->assertOk()->json('token');

        $this->getJson('/api/stats', ['Authorization' => 'Bearer '.$tenant])->assertForbidden();
        $this->getJson('/api/stats')->assertUnauthorized();
    }
}
