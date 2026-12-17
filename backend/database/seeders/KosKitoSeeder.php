<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class KosKitoSeeder extends Seeder
{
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
            User::create([
                'uid' => 'u_'.bin2hex(random_bytes(6)),
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'role' => $role,
            ]);
        }
    }
}
