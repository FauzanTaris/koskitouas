<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Property;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KosKitoApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    /**
     * Login sebagai demo user, kembalikan token + user.
     *
     * @return array{token: string, user: object}
     */
    private function login(string $email, string $password = 'demo1234'): array
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk();

        return [
            'token' => $response->json('token'),
            'user' => $response->json('user'),
        ];
    }

    /**
     * Header Authorization untuk token.
     */
    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer '.$token];
    }

    /**
     * Buat properti dengan pemilik tertentu.
     */
    private function createOwnedProperty(string $id, string $ownerEmail): Property
    {
        return Property::create([
            'id' => $id,
            'name' => 'Kos Uji '.$id,
            'city' => 'Palembang',
            'payload' => ['id' => $id, 'name' => 'Kos Uji '.$id],
            'owner_email' => $ownerEmail,
        ]);
    }

    public function test_health_reports_seed_counts(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('service', 'koskito')
            ->assertJsonPath('properties', 180)
            ->assertJsonPath('users', 4);
    }

    public function test_public_property_listing_and_filters(): void
    {
        $listed = $this->getJson('/api/properties')->assertOk();
        $this->assertSame(180, $listed->json('total'));

        $filtered = $this->getJson('/api/properties?city=Palembang')->assertOk();
        $this->assertGreaterThan(0, $filtered->json('total'));

        $sorted = $this->getJson('/api/properties?sort=price-asc')->assertOk()->json('properties');
        $prices = array_column($sorted, 'price');
        $expected = $prices;
        sort($expected);
        $this->assertSame($expected, $prices);

        $single = $this->getJson('/api/properties/green-residence')->assertOk();
        $this->assertSame('green-residence', $single->json('id'));

        $this->getJson('/api/properties/tidak-ada')->assertNotFound();
    }

    public function test_register_always_creates_tenant(): void
    {
        // input "role" => "owner" harus diabaikan; role selalu tenant.
        $response = $this->postJson('/api/auth/register', [
            'email' => 'baru@uji.id',
            'password' => '123456',
            'name' => 'Baru',
            'role' => 'owner',
        ]);

        $response->assertCreated()->assertJsonPath('user.role', 'tenant');
    }

    public function test_login_is_rate_limited(): void
    {
        // 5 login mencoba dalam 1 menit masih lolos (mungkin 401),
        // ke-6 harus 429.
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => 'pencari@koskito.demo',
                'password' => 'salah',
            ]);
        }

        $this->postJson('/api/auth/login', [
            'email' => 'pencari@koskito.demo',
            'password' => 'salah',
        ])->assertStatus(429);
    }

    public function test_state_requires_authentication(): void
    {
        $this->getJson('/api/state')->assertUnauthorized();
        $this->putJson('/api/state', ['state' => []])->assertUnauthorized();
    }

    public function test_state_uses_token_email(): void
    {
        $login = $this->login('pencari@koskito.demo');
        $headers = $this->authHeaders($login['token']);

        // email di request harus diabaikan; email dari token.
        $this->putJson('/api/state', [
            'email' => 'budi@contoh.id',
            'state' => ['rk_fav' => ['green-residence']],
        ], $headers)->assertOk()->assertJsonPath('ok', true)->assertJsonPath('email', 'pencari@koskito.demo');

        $response = $this->getJson('/api/state', $headers)->assertOk();
        $response->assertJsonPath('email', 'pencari@koskito.demo');
        $response->assertJsonPath('state.rk_fav.0', 'green-residence');

        // state lain tidak boleh terbaca (budi tidak login).
        $budi = $this->login('budi@contoh.id', 'password123');
        $budiResponse = $this->getJson('/api/state', $this->authHeaders($budi['token']))->assertOk();
        $this->assertArrayNotHasKey('rk_fav', $budiResponse->json('state'));
    }

    public function test_bookings_require_authentication(): void
    {
        $this->getJson('/api/bookings')->assertUnauthorized();
        $this->postJson('/api/bookings', ['propertyId' => 'green-residence'])->assertUnauthorized();
    }

    public function test_bookings_are_scoped_per_user(): void
    {
        $this->createOwnedProperty('prop-owned', 'pemilih@koskito.demo');

        $tenant = $this->login('pencari@koskito.demo');
        $tenantHeaders = $this->authHeaders($tenant['token']);

        // tenant membuat booking atas namanya sendiri (email dipaksa ke email token)
        $this->postJson('/api/bookings', [
            'propertyId' => 'prop-owned',
            'roomId' => 'r1',
        ], $tenantHeaders)->assertCreated()->assertJsonPath('email', 'pencari@koskito.demo');

        // tenant tidak boleh mengatur email booking
        $this->postJson('/api/bookings', [
            'propertyId' => 'green-residence',
            'roomId' => 'r1',
            'email' => 'pemilih@koskito.demo',
        ], $tenantHeaders)->assertCreated()->assertJsonPath('email', 'pencari@koskito.demo');

        // daftar sebagai tenant -> hanya booking tenant (total 2)
        $list = $this->getJson('/api/bookings', $tenantHeaders)->assertOk();
        $this->assertSame(2, $list->json('total'));
        foreach ($list->json('bookings') as $booking) {
            $this->assertSame('pencari@koskito.demo', $booking['email']);
        }

        // tenant lain tidak melihat booking tenant
        $budi = $this->login('budi@contoh.id', 'password123');
        $budiList = $this->getJson('/api/bookings', $this->authHeaders($budi['token']))->assertOk();
        $this->assertSame(0, $budiList->json('total'));

        // owner pemilih melihat booking untuk properti miliknya (prop-owned)
        $owner = $this->login('pemilih@koskito.demo');
        $ownerList = $this->getJson('/api/bookings', $this->authHeaders($owner['token']))->assertOk();
        $this->assertSame(1, $ownerList->json('total'));
        $this->assertSame('prop-owned', $ownerList->json('bookings.0.propertyId'));

        // owner pemilik hanya melihat booking di 4 kos miliknya
        // (BK1003 + BK2001..BK2005), tidak ikut booking milik pemilih.
        $otherOwner = $this->login('pemilik@koskito.demo');
        $otherOwnerList = $this->getJson('/api/bookings', $this->authHeaders($otherOwner['token']))->assertOk();
        $this->assertSame(6, $otherOwnerList->json('total'));

        $ownedIds = ['premium-residence', 'sudirman-suites', 'dago-terrace', 'harmoni-residence'];
        foreach ($otherOwnerList->json('bookings') as $booking) {
            $this->assertContains($booking['propertyId'], $ownedIds);
        }
    }

    public function test_stats_require_owner_role(): void
    {
        // tanpa login -> 401
        $this->getJson('/api/stats')->assertUnauthorized();

        // tenant -> 403
        $tenant = $this->login('pencari@koskito.demo');
        $this->getJson('/api/stats', $this->authHeaders($tenant['token']))->assertForbidden();

        // owner -> 200
        $owner = $this->login('pemilih@koskito.demo');
        $response = $this->getJson('/api/stats', $this->authHeaders($owner['token']))->assertOk();
        $this->assertArrayHasKey('revenueSeries', $response->json());
        $this->assertArrayHasKey('occupancySeries', $response->json());
    }

    public function test_owner_web_pages_are_protected(): void
    {
        // tanpa login -> redirect ke /login
        $this->get('/owner')->assertRedirect('/login');
        $this->get('/owner-dashboard')->assertRedirect('/login');

        // tenant -> 403
        $tenant = $this->login('pencari@koskito.demo');
        $this->get('/owner', $this->authHeaders($tenant['token']))->assertForbidden();
        $this->get('/owner-dashboard', $this->authHeaders($tenant['token']))->assertForbidden();

        // owner -> 200
        $owner = $this->login('pemilih@koskito.demo');
        $this->get('/owner', $this->authHeaders($owner['token']))->assertOk();
        $this->get('/owner-dashboard', $this->authHeaders($owner['token']))->assertOk();
    }

    public function test_property_policy_ownership(): void
    {
        $this->createOwnedProperty('prop-owned', 'pemilih@koskito.demo');

        // katalog publik: properti ber-pemilik tetap bisa dilihat siapa pun
        $this->getJson('/api/properties/prop-owned')->assertOk()->assertJsonPath('id', 'prop-owned');

        // tenant boleh melihat...
        $tenant = $this->login('pencari@koskito.demo');
        $this->getJson('/api/properties/prop-owned', $this->authHeaders($tenant['token']))
            ->assertOk()
            ->assertJsonPath('id', 'prop-owned');

        // ...tapi tidak boleh mengubah/mengelola properti pemilik
        $this->putJson('/api/owner/properties/prop-owned', ['name' => 'Dicoba'], $this->authHeaders($tenant['token']))
            ->assertForbidden();
        $this->deleteJson('/api/owner/properties/prop-owned', [], $this->authHeaders($tenant['token']))
            ->assertForbidden();

        // pemilik properti bisa melihat
        $owner = $this->login('pemilih@koskito.demo');
        $this->getJson('/api/properties/prop-owned', $this->authHeaders($owner['token']))
            ->assertOk()
            ->assertJsonPath('id', 'prop-owned');

        // pemilik bisa mengelola propertinya sendiri
        $this->putJson('/api/owner/properties/prop-owned', ['name' => 'Kos Uji Diganti'], $this->authHeaders($owner['token']))
            ->assertOk()
            ->assertJsonPath('ok', true);
        $this->assertSame('Kos Uji Diganti', Property::find('prop-owned')->name);

        // properti tanpa pemilik tetap bisa dilihat publik
        $this->getJson('/api/properties/green-residence')->assertOk()->assertJsonPath('id', 'green-residence');

        // katalog publik tidak di-scope: semua pihak melihat 181 properti
        // (180 seed + prop-owned yang dibuat di test ini)
        $this->getJson('/api/properties')->assertOk()->assertJsonPath('total', 181);
        $this->getJson('/api/properties', $this->authHeaders($owner['token']))->assertOk()->assertJsonPath('total', 181);

        // daftar milik pemilik hanya di endpoint terpisah dan di-scope owner
        $list = $this->getJson('/api/owner/properties', $this->authHeaders($owner['token']))->assertOk();
        $this->assertSame(1, $list->json('total'));
        $this->assertSame('prop-owned', $list->json('properties.0.id'));

        // tenant tidak punya akses sama sekali ke endpoint pemilik
        $this->getJson('/api/owner/properties', $this->authHeaders($tenant['token']))->assertForbidden();
    }

    public function test_review_rules(): void
    {
        // tanpa login -> 401
        $this->postJson('/api/reviews', ['propertyId' => 'green-residence', 'text' => 'x'])
            ->assertUnauthorized();

        $tenant = $this->login('pencari@koskito.demo');
        $headers = $this->authHeaders($tenant['token']);

        // property tidak ada -> 404
        $this->postJson('/api/reviews', ['propertyId' => 'tidak-ada', 'text' => 'x'], $headers)->assertNotFound();

        // property ada tapi belum ada booking -> 403
        $this->postJson('/api/reviews', ['propertyId' => 'green-residence', 'text' => 'x'], $headers)->assertForbidden();

        // booking baru selalu berstatus menunggu konfirmasi (ditentukan server)
        $booking = $this->postJson('/api/bookings', ['propertyId' => 'green-residence', 'roomId' => 'r1'], $headers)
            ->assertCreated()
            ->assertJsonPath('status', 'Menunggu Konfirmasi');

        // booking belum disetujui -> 403, ulasan belum bisa ditulis
        $this->postJson('/api/reviews', [
            'propertyId' => 'green-residence',
            'text' => 'Kosanya nyaman',
            'rating' => 5,
        ], $headers)->assertForbidden();

        // pemilik menyetujui booking (status sah di database)
        Booking::where('id', $booking->json('id'))->update(['status' => 'Disetujui']);

        // ulasan pertama -> 201
        $this->postJson('/api/reviews', [
            'propertyId' => 'green-residence',
            'text' => 'Kosanya nyaman',
            'rating' => 5,
        ], $headers)->assertCreated()->assertJsonPath('propertyId', 'green-residence');

        // ulasan kedua untuk properti yang sama -> 409
        $this->postJson('/api/reviews', [
            'propertyId' => 'green-residence',
            'text' => 'Ulasan lain',
            'rating' => 4,
        ], $headers)->assertConflict();
    }
}
