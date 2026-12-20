<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

abstract class OwnedResourceController extends Controller
{
    protected string $model;
    protected array $rules = [];

    public function index(): JsonResponse
    {
        $class = $this->model;
        return response()->json($class::with('perfil:id,nombre_completo')->orderByDesc('id')->get());
    }

    public function show(int $id): JsonResponse
    {
        $class = $this->model;
        $record = $class::find($id);
        return $record ? response()->json($record) : response()->json(['message' => 'Registro no encontrado.'], 404);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = Validator::make($request->all(), $this->rules)->validate();
        $profile = $request->user()->perfil;
        if (!$profile) return response()->json(['message' => 'El usuario no tiene un perfil asociado.'], 409);
        /** @var Model $record */
        $record = $profile->{$this->relation()}()->create($validated);
        return response()->json($record, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $class = $this->model;
        $record = $class::find($id);
        if (!$record) return response()->json(['message' => 'Registro no encontrado.'], 404);
        if ((int) $record->perfil->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'No tienes permiso para modificar este registro.'], 403);
        }
        $rules = array_map(static fn (array $fieldRules): array => array_merge(['sometimes'], $fieldRules), $this->rules);
        $record->update(Validator::make($request->all(), $rules)->validate());
        return response()->json($record->fresh());
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $class = $this->model;
        $record = $class::find($id);
        if (!$record) return response()->json(['message' => 'Registro no encontrado.'], 404);
        if ((int) $record->perfil->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'No tienes permiso para eliminar este registro.'], 403);
        }
        $record->delete();
        return response()->json(['message' => 'Registro eliminado.']);
    }

    abstract protected function relation(): string;
}
