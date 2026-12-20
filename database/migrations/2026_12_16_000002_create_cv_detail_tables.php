<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('cursos', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('nombre');
            $table->string('institucion')->nullable();
            $table->date('fecha_aprobacion')->nullable();
            $table->text('descripcion')->nullable();
            $table->timestamps();
        });
        Schema::create('habilidades', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('nombre');
            $table->string('nivel')->nullable();
            $table->timestamps();
        });
        Schema::create('experiencias', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('cargo');
            $table->string('empresa');
            $table->date('fecha_inicio')->nullable();
            $table->date('fecha_fin')->nullable();
            $table->text('descripcion')->nullable();
            $table->timestamps();
        });
        Schema::create('proyectos', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('perfil_id')->constrained('perfiles')->cascadeOnDelete();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->string('url')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proyectos');
        Schema::dropIfExists('experiencias');
        Schema::dropIfExists('habilidades');
        Schema::dropIfExists('cursos');
    }
};
