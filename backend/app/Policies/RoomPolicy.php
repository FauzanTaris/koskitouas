<?php

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class RoomPolicy
{
    /**
     * Kamar milik properti. Akses lihat mengikuti PropertyPolicy::view;
     * ubah/hapus hanya pemilik properti.
     */
    public function view(?Property $property, ?User $user = null): bool
    {
        if ($property === null) {
            return false;
        }

        if ($property->owner_email === null) {
            return true;
        }

        return $user !== null && $user->email === $property->owner_email;
    }

    public function update(?Property $property, ?User $user = null): bool
    {
        if ($property === null || $property->owner_email === null || $user === null) {
            return false;
        }

        return $user->email === $property->owner_email;
    }

    public function delete(?Property $property, ?User $user = null): bool
    {
        return $this->update($property, $user);
    }
}
