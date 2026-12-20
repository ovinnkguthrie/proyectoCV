<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Experiencia;
class ExperienciaController extends OwnedResourceController
{
    protected string $model = Experiencia::class;
    protected array $rules = [
        'cargo' => ['required', 'string', 'max:255'], 'empresa' => ['required', 'string', 'max:255'],
        'fecha_inicio' => ['nullable', 'date'], 'fecha_fin' => ['nullable', 'date'],
        'descripcion' => ['nullable', 'string', 'max:3000'],
    ];
    protected function relation(): string { return 'experiencias'; }
}
