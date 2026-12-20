<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CursoController;
use App\Http\Controllers\Api\ExperienciaController;
use App\Http\Controllers\Api\HabilidadController;
use App\Http\Controllers\Api\PerfilController;
use App\Http\Controllers\Api\ProyectoController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/perfiles', [PerfilController::class, 'index']);
Route::get('/perfiles/{id}', [PerfilController::class, 'show'])->whereNumber('id');
foreach ([
    'cursos' => CursoController::class,
    'habilidades' => HabilidadController::class,
    'experiencias' => ExperienciaController::class,
    'proyectos' => ProyectoController::class,
] as $path => $controller) {
    Route::get("/$path", [$controller, 'index']);
    Route::get("/$path/{id}", [$controller, 'show'])->whereNumber('id');
}

Route::middleware('jwt')->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/perfiles/{id}', [PerfilController::class, 'update'])->whereNumber('id');
    Route::post('/perfiles/{id}/foto', [PerfilController::class, 'uploadPhoto'])->whereNumber('id');

    foreach ([
        'cursos' => CursoController::class,
        'habilidades' => HabilidadController::class,
        'experiencias' => ExperienciaController::class,
        'proyectos' => ProyectoController::class,
    ] as $path => $controller) {
        Route::post("/$path", [$controller, 'store']);
        Route::put("/$path/{id}", [$controller, 'update'])->whereNumber('id');
        Route::delete("/$path/{id}", [$controller, 'destroy'])->whereNumber('id');
    }
});
