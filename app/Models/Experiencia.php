<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class Experiencia extends Model
{
    protected $table = 'experiencias';
    protected $fillable = ['perfil_id', 'cargo', 'empresa', 'fecha_inicio', 'fecha_fin', 'descripcion'];
    public function perfil(): BelongsTo { return $this->belongsTo(Perfil::class); }
}
