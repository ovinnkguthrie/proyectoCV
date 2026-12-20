<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Proyecto;
class ProyectoController extends OwnedResourceController
{
    protected string $model = Proyecto::class;
    protected array $rules = [
        'nombre' => ['required', 'string', 'max:255'], 'descripcion' => ['nullable', 'string', 'max:3000'],
        'url' => ['nullable', 'url:http,https', 'max:2048'],
    ];
    protected function relation(): string { return 'proyectos'; }
}
