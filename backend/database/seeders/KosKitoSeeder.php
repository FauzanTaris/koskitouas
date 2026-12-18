<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Promo;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KosKitoSeeder extends Seeder
{
    /**
     * Properti contoh yang tercatat sebagai milik akun demo pemilik.
     */
    private const DEMO_OWNER_EMAIL = 'pemilik@koskito.demo';

    private const DEMO_OWNER_PROPERTIES = [
        'premium-residence',
        'sudirman-suites',
        'dago-terrace',
        'harmoni-residence',
    ];

    /**
     * Isi database dari data seed proyek (js/data.js -> data.json).
     */
    public function run(): void
    {
        $path = database_path('seed/data.json');
        $data = json_decode((string) file_get_contents($path), true) ?: [];

        $this->seedProperties($data['properties'] ?? []);
        $this->seedSettings($data['ownerStats'] ?? []);
        $this->seedBookings($data['seedBookings'] ?? [], $data['incomingRequests'] ?? []);
        $this->seedUsers();
        $this->seedPromos();
    }

    /**
     * @param  array<int, array<string, mixed>>  $properties
     */
    private function seedProperties(array $properties): void
    {
        if (Property::count() > 0) {
            return;
        }

        $now = now();
        $rows = [];

        foreach ($properties as $property) {
            $campus = $property['campus'] ?? ($property['nearCampus'] ?? ($property['campuses'] ?? []));
            $campuses = is_array($campus) ? implode(',', $campus) : (string) $campus;

            // Data contoh: empat kos di bawah tercatat sebagai milik akun demo pemilik.
            $ownerEmail = in_array((string) $property['id'], self::DEMO_OWNER_PROPERTIES, true)
                ? self::DEMO_OWNER_EMAIL
                : null;

            $rows[] = [
                'id' => (string) $property['id'],
                'name' => (string) ($property['name'] ?? ''),
                'city' => (string) ($property['city'] ?? ''),
                'district' => isset($property['district']) ? (string) $property['district'] : null,
                'address' => isset($property['address']) ? (string) $property['address'] : null,
                'description' => isset($property['desc']) ? (string) $property['desc'] : null,
                'price' => (int) ($property['price'] ?? 0),
                'rating' => (float) ($property['rating'] ?? 0),
                'reviews' => (int) ($property['reviews'] ?? 0),
                'total_rooms' => (int) ($property['totalRooms'] ?? 0),
                'available_rooms' => (int) ($property['availableRooms'] ?? 0),
                'campuses' => $campuses,
                'owner_email' => $ownerEmail,
                'payload' => json_encode($property, JSON_UNESCAPED_UNICODE),
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        foreach (array_chunk($rows, 50) as $chunk) {
            Property::insert($chunk);
        }
    }

    /**
     * @param  array<string, mixed>  $stats
     */
    private function seedSettings(array $stats): void
    {
        DB::table('app_settings')->updateOrInsert(
            ['key' => 'stats'],
            ['value' => json_encode($stats, JSON_UNESCAPED_UNICODE)]
        );
    }

    /**
     * @param  array<int, array<string, mixed>>  $seedBookings
     * @param  array<int, array<string, mixed>>  $incomingRequests
     */
    private function seedBookings(array $seedBookings, array $incomingRequests): void
    {
        if (Booking::count() > 0) {
            return;
        }

        $now = now();
        $rows = [];

        foreach (array_merge($seedBookings, $incomingRequests) as $booking) {
            $rows[] = [
                'id' => (string) ($booking['id'] ?? 'BK'.bin2hex(random_bytes(4))),
                'property_id' => isset($booking['propertyId']) ? (string) $booking['propertyId'] : null,
                'room_id' => isset($booking['roomId']) ? (string) $booking['roomId'] : null,
                'email' => isset($booking['email']) ? (string) $booking['email'] : null,
                'status' => isset($booking['status']) ? (string) $booking['status'] : null,
                'source' => 'seed',
                'payload' => json_encode($booking, JSON_UNESCAPED_UNICODE),
                'created_at' => $now,
            ];
        }

        if ($rows !== []) {
            Booking::insert($rows);
        }
    }

    private function seedUsers(): void
    {
        if (User::count() > 0) {
            return;
        }

        $users = [
            ['pencari@koskito.demo', 'demo1234', 'Nadia Pratiwi', 'tenant'],
            ['pemilih@koskito.demo', 'demo1234', 'Hendra Nugraha', 'owner'],
            ['pemilik@koskito.demo', 'demo1234', 'Hendra Nugraha', 'owner'],
            ['budi@contoh.id', 'password123', 'Budi Santoso', 'tenant'],
        ];

        foreach ($users as [$email, $password, $name, $role]) {
            $user = User::create([
                'uid' => 'u_'.bin2hex(random_bytes(6)),
                'name' => $name,
                'email' => $email,
                'password' => $password,
            ]);

            // role diset setelah create karena role tidak boleh diisi lewat mass assignment.
            $user->role = $role;
            $user->save();
        }
    }

    /**
     * Kode promo contoh. KOSKITO150 sudah lewat masa berlaku (30 November
     * 2026) sehingga tidak boleh tampil; dua lainnya masih aktif.
     */
    private function seedPromos(): void
    {
        $promos = [
            [
                'code' => 'KOSKITO150',
                'title' => 'Diskon Penghuni Baru',
                'description' => 'Potongan Rp150.000 untuk bulan pertama bagi kamu yang baru pertama kali sewa lewat KosKito.',
                'terms' => 'Minimum sewa 1 bulan · Syarat & ketentuan berlaku',
                'theme' => null,
                'icon' => 'zap',
                'expires_at' => '2026-11-30 23:59:59',
            ],
            [
                'code' => 'SURVEI100',
                'title' => 'Survei Gratis Voucher',
                'description' => 'Kerjakan survei kos pilihanmu dan dapatkan voucher belanja Rp100.000 setelah survei terkonfirmasi.',
                'terms' => 'Maksimal 1x per akun · Kuota terbatas',
                'theme' => 'amber',
                'icon' => 'rotate-3d',
                'expires_at' => now()->addMonths(6)->endOfDay(),
            ],
            [
                'code' => 'PANJANG6',
                'title' => 'Sewa 6 Bulan Lebih Hemat',
                'description' => 'Harga khusus hingga 6% lebih murah untuk masa sewa 6 bulan atau tahunan di kos pilihan.',
                'terms' => 'Berlaku di semua kota · Tidak dapat digabung',
                'theme' => 'violet',
                'icon' => 'tag',
                'expires_at' => now()->addMonths(9)->endOfDay(),
            ],
        ];

        foreach ($promos as $promo) {
            Promo::updateOrCreate(['code' => $promo['code']], $promo);
        }
    }
}
