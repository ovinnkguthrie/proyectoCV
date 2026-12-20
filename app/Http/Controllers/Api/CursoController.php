<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Curso;
class CursoController extends OwnedResourceController
{
    protected string $model = Curso::class;
    protected array $rules = [
        'nombre' => ['required', 'string', 'max:255'], 'institucion' => ['nullable', 'string', 'max:255'],
        'fecha_aprobacion' => ['nullable', 'date'], 'descripcion' => ['nullable', 'string', 'max:3000'],
    ];
    protected function relation(): string { return 'cursos'; }
}
