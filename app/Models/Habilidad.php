<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Habilidad extends Model
{
    protected $table = 'habilidades';
    protected $fillable = ['perfil_id', 'nombre', 'nivel'];
    public function perfil(): BelongsTo { return $this->belongsTo(Perfil::class); }
}
