<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Property extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'city',
        'district',
        'address',
        'description',
        'price',
        'rating',
        'reviews',
        'total_rooms',
        'available_rooms',
        'campuses',
        'payload',
        'owner_email',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'price' => 'integer',
            'rating' => 'float',
            'reviews' => 'integer',
            'total_rooms' => 'integer',
            'available_rooms' => 'integer',
        ];
    }
}
