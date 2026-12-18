<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Promo extends Model
{
    protected $primaryKey = 'code';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'code',
        'title',
        'description',
        'terms',
        'theme',
        'icon',
        'expires_at',
        'active',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'active' => 'boolean',
        ];
    }

    /**
     * Promo yang aktif dan masa berlakunya belum lewat.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('active', true)
            ->where(function (Builder $q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            });
    }

    /**
     * Apakah masa berlaku promo sudah lewat.
     */
    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }

    /**
     * Bentuk respon sesuai kontrak API KosKito.
     *
     * @return array<string, mixed>
     */
    public function toApiArray(): array
    {
        return [
            'code' => $this->code,
            'title' => $this->title,
            'description' => $this->description,
            'terms' => $this->terms,
            'theme' => $this->theme,
            'icon' => $this->icon,
            'expiresAt' => $this->expires_at?->toIso8601String(),
            'active' => $this->active,
        ];
    }
}
