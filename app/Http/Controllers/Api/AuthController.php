<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Throwable;
class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = Validator::make($request->all(), [
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ])->validate();

        if (!$token = auth('api')->attempt($credentials)) {
            return response()->json(['message' => 'Correo o contraseña incorrectos.'], 401);
        }

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => auth('api')->user()->only(['id', 'name', 'email']),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user()->load('perfil:id,user_id,nombre_completo,titulo,foto_url'));
    }

    public function logout(): JsonResponse
    {
        try {
            auth('api')->logout();
        } catch (Throwable) {
            return response()->json(['message' => 'No se pudo invalidar el token.'], 401);
        }
        return response()->json(['message' => 'Sesión cerrada.']);
    }
}
