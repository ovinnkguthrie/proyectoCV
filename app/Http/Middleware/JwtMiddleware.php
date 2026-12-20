<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        try {
            $user = auth('api')->authenticate();
            if (!$user) return response()->json(['message' => 'Token inválido o expirado.'], 401);
            $request->setUserResolver(static fn () => $user);
        } catch (Throwable $exception) {
            report($exception);
            return response()->json(['message' => 'Token inválido, expirado o ausente.'], 401);
        }
        return $next($request);
    }
}
