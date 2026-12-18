<?php

namespace Tests\Feature;

use App\Models\Booking;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OwnerBookingStatusTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    /**
     * Login sebagai demo user, kembalikan token.
     */
    private function login(string $email, string $password = 'demo1234'): string
    {
        return $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk()->json('token');
    }

    /**
     * Header Authorization untuk token.
     *
     * @return array<string, string>
     */
    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer '.$token];
    }

    /**
     * Booking pertama milik pemilik demo lewat endpoint resmi dasbor.
     */
    private function firstOwnerBookingId(array $headers): string
    {
        $list = $this->getJson('/api/owner/bookings', $headers)->assertOk();
        $this->assertGreaterThan(0, $list->json('total'), 'Pemilik demo harus punya booking.');

        return (string) $list->json('bookings.0.id');
    }

    public function test_owner_can_update_own_booking_status_and_it_persists(): void
    {
        $headers = $this->authHeaders($this->login('pemilik@koskito.demo'));
        $id = $this->firstOwnerBookingId($headers);

        // Pemilik menyetujui booking miliknya sendiri -> 200.
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Disetujui'], $headers)
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('booking.status', 'Disetujui');

        // Bertahan setelah "reload": GET ulang daftar dasbor + kolom database.
        $reloaded = $this->getJson('/api/owner/bookings', $headers)->assertOk();
        $reloadedBooking = collect($reloaded->json('bookings'))->firstWhere('id', $id);
        $this->assertNotNull($reloadedBooking, 'Booking masih ada setelah dimuat ulang.');
        $this->assertSame('Disetujui', $reloadedBooking['status']);

        $booking = Booking::find($id);
        $this->assertSame('Disetujui', $booking->status);
        $this->assertSame('Disetujui', $booking->payload['status']);

        // Nilai "Ditolak" juga sah.
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Ditolak'], $headers)
            ->assertOk()
            ->assertJsonPath('booking.status', 'Ditolak');

        $booking->refresh();
        $this->assertSame('Ditolak', $booking->status);
        $this->assertSame('Ditolak', $booking->payload['status']);
    }

    public function test_booking_status_update_is_forbidden_for_other_owner_and_tenant(): void
    {
        $ownerAHeaders = $this->authHeaders($this->login('pemilik@koskito.demo'));
        $id = $this->firstOwnerBookingId($ownerAHeaders);
        $before = Booking::find($id)->status;

        // Pemilik B (pemilih) bukan pemilik kos booking ini -> 403.
        $ownerBHeaders = $this->authHeaders($this->login('pemilih@koskito.demo'));
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Disetujui'], $ownerBHeaders)
            ->assertForbidden();

        // Penyewa (role:tenant) -> 403.
        $tenantHeaders = $this->authHeaders($this->login('pencari@koskito.demo'));
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Ditolak'], $tenantHeaders)
            ->assertForbidden();

        // Status tidak berubah setelah ditolak dua kali.
        $booking = Booking::find($id);
        $this->assertSame($before, $booking->status);
        $this->assertSame($before, $booking->payload['status']);
    }

    public function test_booking_status_update_validates_auth_status_and_existence(): void
    {
        $headers = $this->authHeaders($this->login('pemilik@koskito.demo'));
        $id = $this->firstOwnerBookingId($headers);
        $before = Booking::find($id)->status;

        // Belum login -> 401.
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Disetujui'])
            ->assertUnauthorized();

        // Status di luar Disetujui/Ditolak -> 422.
        $this->putJson("/api/bookings/{$id}/status", ['status' => 'Menunggu Konfirmasi'], $headers)
            ->assertStatus(422);
        $this->putJson("/api/bookings/{$id}/status", ['status' => ''], $headers)
            ->assertStatus(422);

        // Booking tidak ada -> 404.
        $this->putJson('/api/bookings/BK-TIDAK-ADA/status', ['status' => 'Disetujui'], $headers)
            ->assertNotFound();

        // Booking tetap utuh setelah request tidak sah.
        $this->assertSame($before, Booking::find($id)->status);
    }

    public function test_owner_dashboard_calls_the_status_endpoint(): void
    {
        $js = (string) file_get_contents(public_path('js/pages/owner-dashboard.js'));

        $this->assertStringContainsString('function putJson', $js);
        $this->assertStringContainsString('method: "PUT"', $js);
        $this->assertStringContainsString(
            '"/api/bookings/" + encodeURIComponent(r.id) + "/status"',
            $js,
            'Dasbor pemilik harus memanggil PUT /api/bookings/{id}/status.'
        );
        $this->assertStringContainsString('putJson("/api/bookings/"', $js);
    }
}
