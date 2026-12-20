# Explicación del código — CV Centralizado

Este documento resume cómo está construido el proyecto para que otra IA (o una persona) pueda entenderlo rápido y relacionarlo con los contenidos típicos de un ramo de programación/web.

## 1. Qué es el proyecto

**CV Centralizado** es una aplicación web para publicar los currículums/perfiles profesionales de un equipo. Tiene:

- **Backend (API REST)** en PHP con Laravel.
- **Frontend** en HTML, CSS y JavaScript nativo (sin framework JS), servido por el mismo backend.
- **Autenticación** con JWT (token) para proteger operaciones de edición.
- **Base de datos** SQLite con relaciones entre usuario, perfil y elementos del CV.
- **Despliegue** con Docker + Apache.

En pocas palabras: es un CRUD completo con autenticación, modelo relacional y consumo de API desde el navegador.

## 2. Estructura del proyecto (mapa rápido)

```text
cv-centralizado.-main/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/        # Lógica de endpoints (Auth, Perfil, CRUD recursos)
│   │   └── Middleware/             # Validación JWT y forzado de respuestas JSON
│   └── Models/                     # Modelos Eloquent (User, Perfil, Curso, etc.)
├── bootstrap/app.php               # Arranque Laravel: rutas, middleware, excepciones
├── config/                         # Configuración (auth, jwt, database, etc.)
├── database/
│   ├── migrations/                 # Esquema de tablas y claves foráneas
│   └── seeders/DatabaseSeeder.php  # Datos/cuentas de demostración
├── routes/api.php                  # Definición de rutas API públicas y protegidas
├── public/                         # Frontend servido por Apache
│   ├── index.html, perfil.html, login.html, admin.html
│   └── js/                         # api.js, auth.js, home.js, perfil.js, admin.js
├── docker/                         # entrypoint y configuración PHP uploads
├── Dockerfile                      # Imagen PHP 8.2 + Apache + Composer
├── docker-compose.yml              # Servicio, puertos y volúmenes persistentes
└── .env.example                    # Variables de entorno de ejemplo
```

## 3. Tecnologías y por qué aparecen en un ramo de programación

| Tecnología | Rol en el proyecto | Tema de ramo relacionado |
|---|---|---|
| PHP 8.2 + Laravel 12 | Framework backend, routing, validación, ORM | Backend web, frameworks MVC, POO |
| Eloquent ORM | Modelos y relaciones (`hasOne`, `hasMany`, `belongsTo`) | ORM, mapeo objeto-relacional |
| SQLite | Base de datos relacional embebida | Bases de datos, SQL, modelado relacional |
| JWT (`php-open-source-saver/jwt-auth`) | Login y autorización por token Bearer | Autenticación, seguridad web, stateless auth |
| HTML/CSS/JS nativo | Interfaz y consumo de API con `fetch` | Frontend web, DOM, eventos, Fetch API |
| Docker / Docker Compose | Entorno reproducible (app + volúmenes) | Despliegue, contenedores, DevOps básico |
| Apache | Servidor web que sirve Laravel/public | HTTP, servidores web |

## 4. Arquitectura general (MVC + API REST)

El proyecto sigue el patrón **MVC** de Laravel, adaptado a una API:

- **Model (Modelo):** `app/Models/*.php` representa tablas y relaciones.
- **View (Vista):** en este proyecto la "vista" es principalmente JSON de la API + páginas HTML/JS en `public/`.
- **Controller (Controlador):** `app/Http/Controllers/Api/*.php` recibe requests, valida, consulta/guarda datos y responde JSON.

Flujo típico:
1. El navegador hace una petición HTTP (`fetch`) a `/api/...`.
2. Laravel enruta la petición (`routes/api.php`).
3. Pasa por middleware (ej. JSON forzado, JWT si es ruta privada).
4. El controlador valida datos y usa modelos Eloquent.
5. Eloquent lee/escribe en SQLite.
6. El controlador devuelve JSON.
7. El JS del frontend renderiza el resultado en el DOM.

## 5. Modelo de datos (base de datos)

Definido en migraciones:

- `database/migrations/2026_12_16_000001_create_users_and_perfiles_tables.php`
- `database/migrations/2026_12_16_000002_create_cv_detail_tables.php`

### Tablas y relaciones

- **users**: cuenta de acceso (`name`, `email` único, `password` hasheada).
- **perfiles**: datos del CV (`nombre_completo`, `titulo`, `biografia`, `formacion`, `foto_url`).
  - `user_id` es FK única a `users` → relación **1 a 1** (un usuario tiene un perfil).
- **cursos**, **habilidades**, **experiencias**, **proyectos**: detalles del CV.
  - Cada una tiene `perfil_id` como FK a `perfiles` con `cascadeOnDelete`.
  - Relación **1 a N** (un perfil tiene muchos cursos/habilidades/etc.).

Esto ejemplifica: claves primarias, claves foráneas, unicidad, integridad referencial y borrado en cascada.

## 6. Modelos Eloquent (capa de dominio/datos)

- `User.php`: implementa `JWTSubject` (requerido por JWT), define `perfil()` y oculta `password`.
- `Perfil.php`: define `user()`, `cursos()`, `habilidades()`, `experiencias()`, `proyectos()`.
- `Curso.php`, `Habilidad.php`, `Experiencia.php`, `Proyecto.php`: definen `$fillable` y `perfil()`.

Conceptos: encapsulación de acceso a datos, relaciones ORM, mass assignment (`$fillable`), ocultamiento de campos sensibles (`$hidden`).

## 7. Rutas y API (contrato HTTP)

Archivo: `routes/api.php`.

### Públicas (sin token)
- `POST /api/login` → autentica y entrega JWT.
- `GET /api/perfiles` → lista perfiles (tarjetas).
- `GET /api/perfiles/{id}` → detalle completo de un perfil con sus relaciones.
- `GET /api/{cursos|habilidades|experiencias|proyectos}` y `/{id}` → listados/detalle.

### Protegidas (middleware `jwt`)
- `GET /api/me` → usuario autenticado + su perfil.
- `POST /api/logout` → invalida token.
- `PUT /api/perfiles/{id}` → actualiza perfil propio.
- `POST /api/perfiles/{id}/foto` → sube foto (multipart/form-data).
- `POST/PUT/DELETE /api/{recurso}/{id}` → CRUD de recursos del perfil autenticado.

Conceptos: REST, métodos HTTP, rutas parametrizadas, middleware, separación público/privado.

## 8. Controladores y lógica de negocio

### `AuthController`
- `login`: valida `email` y `password`, intenta `auth('api')->attempt()`. Si es correcto devuelve `token`, tipo, expiración y datos del usuario; si no, 401.
- `me`: devuelve el usuario autenticado con su perfil.
- `logout`: invalida el token (cierra sesión del lado del servidor/JWT blacklist).

### `PerfilController`
- `index`: lista perfiles con conteo de relaciones (`withCount`).
- `show`: carga perfil con `cursos, habilidades, experiencias, proyectos`.
- `update`: valida datos, verifica propiedad (`user_id` del perfil == usuario autenticado), actualiza.
- `uploadPhoto`: valida imagen (jpg/jpeg/png/webp, máx 10MB), la guarda en disco `public`, actualiza `foto_url` y borra la foto anterior si era local.

### `OwnedResourceController` (clase base abstracta) + controladores hijos
Patrón de reutilización para CRUD de `Curso`, `Habilidad`, `Experiencia`, `Proyecto`:
- Define `index/show/store/update/destroy` genéricos.
- Cada hijo define `$model`, `$rules` (validación) y `relation()` (nombre de relación en Perfil).
- `store`: crea el registro dentro del perfil del usuario autenticado.
- `update/destroy`: comprueba que el recurso pertenezca al usuario autenticado (autorización por propietario).

Conceptos: herencia, clase abstracta, polimorfismo, DRY (no repetir CRUD), validación de entrada, autorización por ownership.

## 9. Middleware y seguridad

- `ApiJsonMiddleware` (`app/Http/Middleware/ApiJsonMiddleware.php`): fuerza `Accept: application/json` para respuestas consistentes.
- `JwtMiddleware` (`app/Http/Middleware/JwtMiddleware.php`): autentica el token; si falta/es inválido/expiró responde 401.
- Registro en `bootstrap/app.php`: se antepone JSON a grupo API y se aliasa `jwt`.

Medidas de seguridad visibles en el código:
- Contraseñas hasheadas (`Hash::make`, nunca texto plano).
- Token JWT con expiración (`JWT_TTL`).
- Autorización por propietario antes de editar/borrar (evita que un usuario modifique datos de otro).
- Validación de datos en servidor (tipos, longitudes, formatos, URL, fecha, imagen).
- `foto_url` validada como URL http/https; subida de imagen restringida por tipo y tamaño.
- Claves/secretos por variables de entorno (`.env`, no hardcodeadas en repo).
- Respuestas de error adecuadas (401 no autenticado, 403 sin permiso, 404 no encontrado, 409 conflicto).

## 10. Frontend (consumo de API)

- `public/js/api.js`: wrapper `apiFetch()` centraliza base URL, headers JSON, adjunta `Authorization: Bearer <token>` desde `localStorage`, maneja errores y redirige a login ante 401 en admin.
- `public/js/auth.js`: login; guarda token en `localStorage` (`jwt`) y redirige a admin.
- `public/js/home.js`: carga `/perfiles` público y renderiza tarjetas en el DOM.
- `public/js/perfil.js`: lee `id` desde query string, carga `/perfiles/{id}` y renderiza secciones del CV.
- `public/js/admin.js`: verifica sesión con `/me`, permite editar perfil, subir foto y hacer CRUD de recursos; usa FormData para la foto y JSON para el resto.

Conceptos: SPA ligera sin framework, DOM API, eventos, Fetch API, async/await, manejo de estado mínimo (token + perfil actual), separación por responsabilidades.

## 11. Configuración importante

- `config/auth.php`: guard por defecto `api` con driver `jwt`, proveedor Eloquent `User`.
- `config/jwt.php`: secreto, TTL, algoritmo HS256, claims y blacklist.
- `config/database.php`: conexión por defecto SQLite (`database/database.sqlite` o `DB_DATABASE`).
- `.env.example`: muestra variables esperadas (APP_*, DB_SQLITE, JWT_*).

## 12. Docker y ejecución

- `Dockerfile`: imagen `php:8.2-apache`, instala extensiones PDO/SQLite/zip, habilita rewrite, instala Composer deps, configura permisos.
- `docker/entrypoint.sh`: genera `APP_KEY` y `JWT_SECRET` si faltan, crea `storage:link`, ejecuta `php artisan migrate --seed --force`, arranca Apache.
- `docker-compose.yml`: expone `8000:80`, usa SQLite en volumen `sqlite_data` y guarda fotos en volumen `profile_photos`.

Conceptos: infraestructura como código, contenedores, persistencia con volúmenes, arranque reproducible.

## 13. Datos de demostración (seed)

`database/seeders/DatabaseSeeder.php` crea/actualiza 2 usuarios (`integrante1@cv.local` / `124` y `integrante2@cv.local` / `125`), sus perfiles y registros de ejemplo. También elimina una cuenta demo obsoleta. Son credenciales temporales para pruebas locales; no deben usarse en producción.

## 14. Cómo explicarlo en un ramo de programación (guía de mapeo)

Puedes relacionar este código con estos contenidos de curso:

1. **Programación web cliente-servidor**: navegador (JS) consume API; servidor (Laravel) procesa y responde.
2. **HTTP/REST**: métodos GET/POST/PUT/DELETE, códigos de estado, JSON, recursos (`/perfiles`, `/cursos`).
3. **Arquitectura MVC**: modelos, controladores, rutas; vistas como JSON/HTML.
4. **POO en PHP**: clases, herencia (`OwnedResourceController` abstracta), interfaces (`JWTSubject`), encapsulación.
5. **Base de datos relacional**: tablas, PK/FK, 1:1 y 1:N, integridad referencial, migraciones.
6. **ORM**: Eloquent mapea tablas a objetos y relaciones.
7. **Validación y manejo de errores**: reglas de validación, respuestas 401/403/404/409.
8. **Autenticación y autorización**: JWT (quién eres) + chequeo de propietario (qué puedes modificar).
9. **Seguridad básica**: hash de contraseñas, secretos en entorno, validación de uploads, control de acceso.
10. **Frontend con JS**: fetch asíncrono, DOM, eventos, almacenamiento de token, renderizado dinámico.
11. **Despliegue**: Docker, variables de entorno, persistencia, servidor Apache.

## 15. Puntos buenos para mencionar en una evaluación

- Uso de una **clase abstracta** para evitar duplicar CRUD (buen diseño).
- Separación clara entre **rutas públicas y protegidas**.
- **Validación** tanto en creación como en actualización.
- **Autorización por dueño** del recurso (no solo autenticación).
- **Persistencia** de DB y archivos en volúmenes Docker.
- Frontend desacoplado por funciones/archivos (`api.js` como cliente HTTP común).

## 16. Limitaciones / mejoras posibles (útil para análisis crítico)

- No hay pruebas automatizadas (tests) en el repo.
- El token se guarda en `localStorage` (simple, pero sensible a XSS; en otros contextos se evalúan cookies HttpOnly).
- No hay paginación en listados.
- No hay roles/perfiles de administrador más allá del "dueño" del perfil.
- La configuración de CORS/orígenes y hardening de producción debería revisarse al desplegar.
- El seeder incluye credenciales demo fijas (solo para entorno local).

## 17. Prompt sugerido para pasar a otra IA

Puedes copiar y pegar esto junto con este archivo:

> "Te paso el archivo `docs/EXPLICACION_CODIGO.md` de un proyecto llamado CV Centralizado (Laravel + API REST + JWT + SQLite + frontend HTML/CSS/JS + Docker). 
> 1) Explícame el código con enfoque de ramo de programación web/full-stack, 
> 2) relacionalo con conceptos de MVC, REST, ORM, autenticación JWT, validación, autorización, base de datos relacional y despliegue con Docker, 
> 3) dame un resumen que pueda usar para estudiarlo/defenderlo, 
> 4) señala qué archivo ver para cada concepto." 

---

**Nota de alcance:** Esta explicación se basa en el código fuente del repositorio (rutas, modelos, controladores, middleware, migraciones, JS y Docker). No interpreta la documentación PDF binaria incluida en `docs/`.
