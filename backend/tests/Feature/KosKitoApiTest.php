<?php

namespace Tests\Feature;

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

    public function test_health_reports_seed_counts(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('service', 'koskito')
            ->assertJsonPath('properties', 180)
            ->assertJsonPath('users', 4);
    }

    public function test_properties_can_be_listed_and_filtered(): void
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
    }

    public function test_single_property_returns_payload(): void
    {
        $this->getJson('/api/properties/green-residence')
            ->assertOk()
            ->assertJsonPath('id', 'green-residence')
            ->assertJsonPath('city', 'Palembang');

        $this->getJson('/api/properties/tidak-ada')->assertNotFound();
    }

    public function test_demo_user_can_login_and_read_profile(): void
    {
        $login = $this->postJson('/api/auth/login', [
            'email' => 'pencari@koskito.demo',
            'password' => 'demo1234',
        ])->assertOk()->assertJsonPath('user.role', 'tenant');

        $this->getJson('/api/auth/me', ['Authorization' => 'Bearer '.$login->json('token')])
            ->assertOk()
            ->assertJsonPath('user.email', 'pencari@koskito.demo');
    }

    public function test_register_rejects_duplicate_email(): void
    {
        $this->postJson('/api/auth/register', [
            'email' => 'baru@uji.id',
            'password' => '123456',
            'name' => 'Baru',
        ])->assertCreated();

        $this->postJson('/api/auth/register', [
            'email' => 'baru@uji.id',
            'password' => '123456',
        ])->assertStatus(409);
    }

    public function test_state_round_trips_per_user(): void
    {
        $this->putJson('/api/state', [
            'email' => 'pencari@koskito.demo',
            'state' => ['rk_fav' => ['green-residence']],
        ])->assertOk()->assertJsonPath('ok', true);

        $this->getJson('/api/state?email=pencari@koskito.demo')
            ->assertOk()
            ->assertJsonPath('state.rk_fav.0', 'green-residence');
    }

    public function test_state_requires_an_email(): void
    {
        $this->putJson('/api/state', ['state' => ['rk_fav' => []]])->assertUnauthorized();
    }

    public function test_review_requires_property_and_text(): void
    {
        $this->postJson('/api/reviews', ['text' => ''])->assertBadRequest();

        $this->postJson('/api/reviews', [
            'propertyId' => 'green-residence',
            'text' => 'Kosnya nyaman',
            'rating' => 5,
        ])->assertCreated()->assertJsonPath('propertyId', 'green-residence');
    }

    public function test_bookings_can_be_created_and_listed(): void
    {
        $this->postJson('/api/bookings', [
            'propertyId' => 'green-residence',
            'roomId' => 'r1',
            'email' => 'pencari@koskito.demo',
        ])->assertCreated()->assertJsonPath('status', 'Menunggu Konfirmasi');

        $this->getJson('/api/bookings')->assertOk()->assertJsonStructure(['total', 'bookings']);
    }

    public function test_stats_and_clean_pages_are_served(): void
    {
        $this->getJson('/api/stats')->assertOk()->assertJsonStructure(['revenueSeries', 'occupancySeries']);

        $this->get('/')->assertOk();
        $this->get('/login')->assertOk();
        $this->get('/search')->assertOk();
    }
}
