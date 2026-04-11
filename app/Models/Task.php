<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'status',
        'due_date',
    ];

    // Relationship — Task belongs to a User
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}