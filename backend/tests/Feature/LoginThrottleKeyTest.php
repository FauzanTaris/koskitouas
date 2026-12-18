<?php

namespace Tests\Feature;

use Database\Seeders\KosKitoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginThrottleKeyTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(KosKitoSeeder::class);
    }

    public function test_login_throttle_key_combines_email_and_ip(): void
    {
        // Semua request memakai IP yang sama (127.0.0.1 di tes).

        // 5 percobaan gagal untuk email A masih diteruskan ke controller (401).
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/auth/login', [
                'email' => 'pencari@koskito.demo',
                'password' => 'salah',
            ])->assertStatus(401);
        }

        // Percobaan ke-6 untuk email A dibatasi.
        $this->postJson('/api/auth/login', [
            'email' => 'pencari@koskito.demo',
            'password' => 'salah',
        ])->assertStatus(429);

        // Email B dari IP yang sama TIDAK ikut terbatas: tetap 401 (salah
        // sandi), bukan 429 — bukti kunci rate limit = email + IP.
        $this->postJson('/api/auth/login', [
            'email' => 'pemilik@koskito.demo',
            'password' => 'salah',
        ])->assertStatus(401);

        // Login email B dengan kata sandi benar tetap berhasil.
        $this->postJson('/api/auth/login', [
            'email' => 'pemilik@koskito.demo',
            'password' => 'demo1234',
        ])->assertOk();
    }
}
