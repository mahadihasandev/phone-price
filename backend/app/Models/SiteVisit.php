<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'phone_id',
    'visitor_hash',
    'ip_address',
    'user_agent',
    'path',
    'referer',
    'visited_date',
    'created_at',
])]
class SiteVisit extends Model
{
    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'visited_date' => 'date',
            'created_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Phone, $this>
     */
    public function phone(): BelongsTo
    {
        return $this->belongsTo(Phone::class);
    }
}
