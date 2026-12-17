<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $primaryKey = 'id';

    public $incrementing = false;

    protected $keyType = 'string';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'property_id',
        'author',
        'email',
        'rating',
        'text',
        'created_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    /**
     * Bentuk respon sesuai kontrak API KosKito.
     *
     * @return array<string, mixed>
     */
    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'propertyId' => $this->property_id,
            'author' => $this->author,
            'email' => $this->email,
            'rating' => $this->rating,
            'text' => $this->text,
            'createdAt' => $this->created_at?->utc()->format('Y-m-d\TH:i:s.v\Z'),
        ];
    }
}
