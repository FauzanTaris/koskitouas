<?php

namespace Tests\Feature;

use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OwnerSessionCookieTest extends TestCase
{
    use RefreshDatabase;

    private const COOKIE = 'koskito_token';

    private const OWNER = 'pemilik@koskito.demo';

    private const TENANT = 'pencari@koskito.demo';

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);

        // Request JSON pada tes hanya membawa cookie bila withCredentials
        // aktif (browser mengirim cookie same-origin secara default).
        $this->withCredentials();
    }

    /**
     * Login, kembalikan token + cookie sesi mentah dari respons.
     *
     * @return array{token: string}
     */
    private function loginOwner(): array
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => self::OWNER,
            'password' => 'demo1234',
        ])->assertOk();

        $token = $response->json('token');

        // Login menyetel cookie sesi HttpOnly dengan nilai token yang sama.
        $response->assertPlainCookie(self::COOKIE, $token);

        return ['token' => $token];
    }

    public function test_owner_pages_open_with_session_cookie_without_bearer_header(): void
    {
        $token = $this->loginOwner()['token'];

        // Browser navigasi halaman owner hanya membawa cookie (tanpa Bearer).
        $this->withUnencryptedCookie(self::COOKIE, $token);

        $this->get('/owner')->assertOk();
        $this->get('/owner-dashboard')->assertOk();

        // Data sensitif tetap diambil dari API yang dijaga role:owner.
        $this->getJson('/api/stats')
            ->assertOk()
            ->assertJsonPath('owner.email', self::OWNER);
        $this->getJson('/api/owner/properties')->assertOk()->assertJsonPath('total', 4);
        $this->getJson('/api/owner/bookings')->assertOk()->assertJsonPath('total', 6);
        $this->getJson('/api/auth/me')->assertOk()->assertJsonPath('user.email', self::OWNER);
    }

    public function test_tenant_session_cookie_cannot_open_owner_resources(): void
    {
        $login = $this->postJson('/api/auth/login', [
            'email' => self::TENANT,
            'password' => 'demo1234',
        ])->assertOk();

        $login->assertPlainCookie(self::COOKIE, $login->json('token'));

        $this->withUnencryptedCookie(self::COOKIE, $login->json('token'));

        // Cookie penyewa tetap ditolak server untuk semua resource owner.
        $this->getJson('/api/stats')->assertForbidden();
        $this->getJson('/api/owner/properties')->assertForbidden();
        $this->getJson('/api/owner/bookings')->assertForbidden();
        $this->get('/owner-dashboard')->assertForbidden();
        $this->get('/owner')->assertForbidden();
    }

    public function test_owner_resources_require_a_session(): void
    {
        // Tanpa cookie maupun Bearer: halaman owner diarahkan ke /login,
        // endpoint API menjawab 401.
        $this->get('/owner-dashboard')->assertRedirect('/login');
        $this->get('/owner')->assertRedirect('/login');
        $this->getJson('/api/stats')->assertUnauthorized();
        $this->getJson('/api/owner/properties')->assertUnauthorized();
    }

    public function test_logout_revokes_cookie_session_and_token(): void
    {
        $token = $this->loginOwner()['token'];

        $this->withUnencryptedCookie(self::COOKIE, $token);
        $this->getJson('/api/stats')->assertOk();

        // Logout mencabut token dan mengirim cookie kedaluwarsa.
        $this->postJson('/api/auth/logout')
            ->assertOk()
            ->assertPlainCookie(self::COOKIE, '');

        // Cookie lama tidak berlaku lagi setelah token dicabut.
        $this->getJson('/api/stats')->assertUnauthorized();
        $this->get('/owner-dashboard')->assertRedirect('/login');
    }
}
