<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use App\Models\Perfil;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
class PerfilController extends Controller
{
    private const DETAILS = ['cursos', 'habilidades', 'experiencias', 'proyectos'];

    public function index(): JsonResponse
    {
        return response()->json(Perfil::select(['id', 'user_id', 'nombre_completo', 'foto_url', 'titulo', 'biografia'])
            ->withCount(self::DETAILS)->orderBy('id')->get());
    }

    public function show(int $id): JsonResponse
    {
        $profile = Perfil::with(self::DETAILS)->find($id);
        return $profile ? response()->json($profile) : response()->json(['message' => 'Perfil no encontrado.'], 404);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $profile = Perfil::find($id);
        if (!$profile) return response()->json(['message' => 'Perfil no encontrado.'], 404);
        if ((int) $profile->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'No tienes permiso para modificar este perfil.'], 403);
        }
        $data = Validator::make($request->all(), [
            'nombre_completo' => ['sometimes', 'required', 'string', 'max:255'],
            'foto_url' => ['sometimes', 'nullable', 'url:http,https', 'max:2048'],
            'titulo' => ['sometimes', 'nullable', 'string', 'max:255'],
            'biografia' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'formacion' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ])->validate();
        $profile->update($data);
        return response()->json($profile->fresh()->load(self::DETAILS));
    }

    public function uploadPhoto(Request $request, int $id): JsonResponse
    {
        $profile = Perfil::find($id);
        if (!$profile) return response()->json(['message' => 'Perfil no encontrado.'], 404);
        if ((int) $profile->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'No tienes permiso para modificar este perfil.'], 403);
        }

        $data = Validator::make($request->all(), [
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
        ])->validate();
        $path = $data['foto']->store("perfiles/{$profile->id}", 'public');
        if ($path === false) {
            return response()->json(['message' => 'No se pudo guardar la fotografía.'], 500);
        }

        $oldPath = $this->storedPhotoPath($profile->foto_url, $profile->id);
        $profile->update(['foto_url' => Storage::disk('public')->url($path)]);
        if ($oldPath && $oldPath !== $path) {
            Storage::disk('public')->delete($oldPath);
        }

        return response()->json($profile->fresh()->load(self::DETAILS));
    }

    private function storedPhotoPath(?string $url, int $profileId): ?string
    {
        $prefix = rtrim(Storage::disk('public')->url("perfiles/{$profileId}"), '/') . '/';
        if (!$url || !str_starts_with($url, $prefix)) return null;

        $filename = substr($url, strlen($prefix));
        return $filename !== '' && !str_contains($filename, '/') ? "perfiles/{$profileId}/{$filename}" : null;
    }
}
