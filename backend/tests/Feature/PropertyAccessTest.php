<?php

namespace Tests\Feature;

use App\Models\Property;
use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PropertyAccessTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Owner A: akun demo yang memiliki 4 kos (lihat KosKitoSeeder).
     */
    private const OWNER_A = 'pemilik@koskito.demo';

    /**
     * Owner B: akun demo pemilik tanpa satu pun properti.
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
    private function tokenFor(string $email, string $password = 'demo1234'): string
    {
        return $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk()->json('token');
    }

    /**
     * Header Authorization untuk token.
     */
    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer '.$token];
    }

    public function test_public_catalog_is_not_scoped_by_owner(): void
    {
        // Katalog publik menampilkan seluruh properti (180 data seed).
        $this->getJson('/api/properties')->assertOk()->assertJsonPath('total', 180);

        // Detail properti ber-pemilik bisa dibuka tanpa login.
        $this->getJson('/api/properties/premium-residence')
            ->assertOk()
            ->assertJsonPath('id', 'premium-residence');

        // Penyewa juga bisa membuka detail properti ber-pemilik.
        $tenant = $this->tokenFor('pencari@koskito.demo');
        $this->getJson('/api/properties/premium-residence', $this->authHeaders($tenant))
            ->assertOk()
            ->assertJsonPath('id', 'premium-residence');

        // Katalog tidak ikut ter-scope saat owner login.
        $ownerB = $this->tokenFor(self::OWNER_B);
        $this->getJson('/api/properties', $this->authHeaders($ownerB))
            ->assertOk()
            ->assertJsonPath('total', 180);
    }

    public function test_owner_properties_endpoint_is_scoped_to_logged_in_owner(): void
    {
        $ownerA = $this->tokenFor(self::OWNER_A);
        $ownerB = $this->tokenFor(self::OWNER_B);
        $tenant = $this->tokenFor('pencari@koskito.demo');

        // Owner A hanya melihat 4 kos miliknya sendiri.
        $listA = $this->getJson('/api/owner/properties', $this->authHeaders($ownerA))->assertOk();
        $this->assertSame(4, $listA->json('total'));

        $ids = array_column($listA->json('properties'), 'id');
        sort($ids);
        $this->assertSame(
            ['dago-terrace', 'harmoni-residence', 'premium-residence', 'sudirman-suites'],
            $ids
        );

        // Owner B tidak melihat satu pun properti owner A.
        $listB = $this->getJson('/api/owner/properties', $this->authHeaders($ownerB))->assertOk();
        $this->assertSame(0, $listB->json('total'));

        // Penyewa tidak punya akses ke endpoint pemilik.
        $this->getJson('/api/owner/properties', $this->authHeaders($tenant))->assertForbidden();

        // Tanpa login sama sekali -> 401.
        $this->getJson('/api/owner/properties')->assertUnauthorized();
    }

    public function test_tenant_can_view_but_not_edit_owned_property(): void
    {
        $tenant = $this->tokenFor('pencari@koskito.demo');
        $headers = $this->authHeaders($tenant);

        $before = Property::find('premium-residence');

        // Penyewa boleh membuka detail properti ber-pemilik.
        $this->getJson('/api/properties/premium-residence', $headers)
            ->assertOk()
            ->assertJsonPath('id', 'premium-residence');

        // ...tetapi tidak boleh mengubah atau menghapusnya.
        $this->putJson('/api/owner/properties/premium-residence', ['name' => 'Dibobol'], $headers)
            ->assertForbidden();
        $this->deleteJson('/api/owner/properties/premium-residence', [], $headers)
            ->assertForbidden();

        // Data tetap utuh.
        $after = Property::find('premium-residence');
        $this->assertNotNull($after);
        $this->assertSame($before->name, $after->name);
    }

    public function test_owner_b_cannot_manage_owner_a_property(): void
    {
        $ownerB = $this->tokenFor(self::OWNER_B);
        $headersB = $this->authHeaders($ownerB);

        $before = Property::find('premium-residence');

        // Owner B mencoba mengubah dan menghapus milik owner A -> 403.
        $this->putJson('/api/owner/properties/premium-residence', ['name' => 'Milik B'], $headersB)
            ->assertForbidden();
        $this->deleteJson('/api/owner/properties/premium-residence', [], $headersB)
            ->assertForbidden();

        // Properti owner A tidak berubah dan tidak hilang.
        $after = Property::find('premium-residence');
        $this->assertNotNull($after);
        $this->assertSame($before->name, $after->name);

        // Owner A tetap bisa mengelola propertinya sendiri.
        $ownerA = $this->tokenFor(self::OWNER_A);
        $this->putJson('/api/owner/properties/premium-residence', [
            'name' => 'Premium Residence Baru',
        ], $this->authHeaders($ownerA))
            ->assertOk()
            ->assertJsonPath('ok', true);

        $this->assertSame('Premium Residence Baru', Property::find('premium-residence')->name);
    }
}
