<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\Property;
use App\Models\User;

class BookingPolicy
{
    /**
     * Lihat booking: tenant hanya booking atas namanya sendiri;
     * pemilik hanya booking di kos miliknya.
     */
    public function view(Booking $booking, ?User $user = null): bool
    {
        if ($user === null) {
            return false;
        }

        if ($user->role === 'tenant') {
            return $booking->email === $user->email;
        }

        $property = $this->propertyOf($booking);

        return $property !== null && $property->owner_email === $user->email;
    }

    /**
     * Ubah/hapus booking: hanya pemilik yang memegang kos itu.
     */
    public function update(Booking $booking, ?User $user = null): bool
    {
        if ($user === null || $user->role !== 'owner') {
            return false;
        }

        $property = $this->propertyOf($booking);

        return $property !== null && $property->owner_email === $user->email;
    }

    public function delete(Booking $booking, ?User $user = null): bool
    {
        return $this->update($booking, $user);
    }

    /**
     * Sumber property dari booking (bisa null).
     */
    private function propertyOf(Booking $booking): ?Property
    {
        if ($booking->property_id === null) {
            return null;
        }

        return Property::find($booking->property_id);
    }
}
