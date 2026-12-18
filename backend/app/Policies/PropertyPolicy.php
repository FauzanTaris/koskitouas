<?php

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    /**
     * Lihat properti: katalog publik, terbuka untuk semua orang
     * (termasuk properti yang mencantumkan pemilik).
     */
    public function view(?Property $property, ?User $user = null): bool
    {
        return $property !== null;
    }

    /**
     * Ubah properti: hanya pemilik yang mencantumkan kepemilikan.
     */
    public function update(?Property $property, ?User $user = null): bool
    {
        return $property !== null
            && $property->owner_email !== null
            && $user !== null
            && $user->email === $property->owner_email;
    }

    /**
     * Hapus properti: hanya pemiliknya.
     */
    public function delete(?Property $property, ?User $user = null): bool
    {
        return $this->update($property, $user);
    }
}
