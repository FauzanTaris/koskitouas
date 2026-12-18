<?php

namespace Tests\Feature;

use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StateSanitizationTest extends TestCase
{
    use RefreshDatabase;

    private const TENANT = 'pencari@koskito.demo';

    /**
     * Kunci state yang tidak boleh pernah bisa ditulis lewat API.
     */
    private const BLOCKED = ['role', 'email', 'password', 'rk_user', 'rk_bookings'];

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    /**
     * Header Authorization akun penyewa.
     */
    private function tenantHeaders(): array
    {
        $login = $this->postJson('/api/auth/login', [
            'email' => self::TENANT,
            'password' => 'demo1234',
        ])->assertOk();

        return ['Authorization' => 'Bearer '.$login->json('token')];
    }

    public function test_blocked_keys_are_ignored_in_bulk_state_update(): void
    {
        $headers = $this->tenantHeaders();

        $this->putJson('/api/state', [
            'state' => [
                'role' => 'owner',
                'email' => 'pemilik@koskito.demo',
                'password' => 'dihack',
                'rk_user' => ['role' => 'owner', 'email' => 'pemilik@koskito.demo'],
                'rk_bookings' => [['id' => 'BK1001']],
                'rk_fav' => ['green-residence'],
            ],
        ], $headers)->assertOk()->assertJsonPath('ok', true);

        $state = $this->getJson('/api/state', $headers)->assertOk()->json('state');

        // Kunci normal tersimpan...
        $this->assertSame(['green-residence'], $state['rk_fav']);

        // ...kunci terlarang tidak pernah masuk.
        foreach (self::BLOCKED as $blocked) {
            $this->assertArrayNotHasKey($blocked, $state);
        }
    }

    public function test_blocked_keys_are_ignored_in_single_key_update(): void
    {
        $headers = $this->tenantHeaders();

        foreach ([
            ['key' => 'role', 'value' => 'owner'],
            ['key' => 'email', 'value' => 'pemilik@koskito.demo'],
            ['key' => 'password', 'value' => 'dihack'],
            ['key' => 'rk_user', 'value' => ['role' => 'owner']],
            ['key' => 'rk_bookings', 'value' => [['id' => 'BK1001']]],
            ['key' => 'rk_fav', 'value' => ['green-residence']],
        ] as $payload) {
            $this->putJson('/api/state', $payload, $headers)->assertOk();
        }

        $state = $this->getJson('/api/state', $headers)->assertOk()->json('state');

        $this->assertSame(['green-residence'], $state['rk_fav']);

        foreach (self::BLOCKED as $blocked) {
            $this->assertArrayNotHasKey($blocked, $state);
        }
    }

    public function test_state_write_cannot_escalate_role_or_touch_identity(): void
    {
        $headers = $this->tenantHeaders();

        // Penyewa mencoba menaikkan dirinya jadi owner lewat state.
        $this->putJson('/api/state', ['key' => 'role', 'value' => 'owner'], $headers)->assertOk();
        $this->putJson('/api/state', ['state' => ['role' => 'owner', 'email' => 'pemilik@koskito.demo']], $headers)->assertOk();

        // Identitas dari server tidak berubah.
        $this->getJson('/api/auth/me', $headers)
            ->assertOk()
            ->assertJsonPath('user.email', self::TENANT)
            ->assertJsonPath('user.role', 'tenant');

        // Role tetap tenant -> resource owner tetap ditolak.
        $this->getJson('/api/stats', $headers)->assertForbidden();
        $this->getJson('/api/owner/properties', $headers)->assertForbidden();
    }
}
