<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Habilidad;
class HabilidadController extends OwnedResourceController
{
    protected string $model = Habilidad::class;
    protected array $rules = ['nombre' => ['required', 'string', 'max:255'], 'nivel' => ['nullable', 'string', 'max:100']];
    protected function relation(): string { return 'habilidades'; }
}
