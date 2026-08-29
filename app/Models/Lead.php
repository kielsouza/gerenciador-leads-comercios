<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    use HasFactory;

    protected $table = 'leads';

    protected $fillable = [
        'name',
        'niche',
        'niche_id',
        'phone',
        'phone_raw',
        'has_whatsapp',
        'email',
        'contact_person',
        'address',
        'neighborhood',
        'city',
        'state',
        'country',
        'distance_km',
        'cnpj',
        'rating',
        'reviews_count',
        'deal_value',
        'stage',
        'source',
        'notes',
    ];

    protected $casts = [
        'has_whatsapp' => 'boolean',
        'distance_km' => 'float',
        'rating' => 'float',
        'reviews_count' => 'integer',
        'deal_value' => 'float',
        'notes' => 'array',
    ];
}
