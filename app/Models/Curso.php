<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Curso extends Model
{
    protected $fillable = ['perfil_id', 'nombre', 'institucion', 'fecha_aprobacion', 'descripcion'];
    public function perfil(): BelongsTo { return $this->belongsTo(Perfil::class); }
}
