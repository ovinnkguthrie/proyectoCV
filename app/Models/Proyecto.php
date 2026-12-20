<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Proyecto extends Model
{
    protected $table = 'proyectos';
    protected $fillable = ['perfil_id', 'nombre', 'descripcion', 'url'];
    public function perfil(): BelongsTo { return $this->belongsTo(Perfil::class); }
}
