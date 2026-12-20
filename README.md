# CV Centralizado

Plataforma de portafolios curriculares para presentar los perfiles profesionales del equipo. Laravel entrega una API REST JSON y sirve, desde el mismo origen, un frontend HTML, CSS y JavaScript nativo.

## Tecnologías

- PHP 8.2, Laravel 12 y Eloquent (MVC).
- JWT con `php-open-source-saver/jwt-auth` 2.8.x (compatible con PHP 8.2).
- SQLite en `/var/lib/cv/database.sqlite` dentro del volumen Docker persistente `sqlite_data`; las fotografías subidas se guardan en el volumen `profile_photos`.
- HTML5, CSS3 y Vanilla JavaScript con Fetch API y `localStorage`.
- Docker Compose y Apache.

## Inicio rápido con Docker

Requiere Docker Desktop o Docker Engine con Docker Compose. No necesita PHP ni Composer en el equipo anfitrión.

```sh
docker compose up --build
```

Abrir <http://localhost:8000>. Al iniciar, el contenedor prepara las claves locales si faltan, crea el enlace público para las fotografías, ejecuta las migraciones y carga los datos de demostración. La base y las fotografías sobreviven a `docker compose down`; `docker compose down -v` elimina ambos volúmenes y sus datos.

`.env.example` muestra la configuración SQLite. Si se crea un `.env` local, Compose lo carga y el archivo permanece fuera del repositorio. Las claves vacías son generadas para el contenedor; para conservar una clave JWT estable entre recreaciones, definir `JWT_SECRET` en el `.env` local. Las claves y contraseñas reales no deben subirse a GitHub.

## Cuentas de demostración

Las dos cuentas son generadas por `DatabaseSeeder`; las contraseñas se guardan hasheadas. Estas credenciales son únicamente para la demostración local y se deben cambiar antes de publicar o desplegar el sistema.

| Usuario | Correo | Contraseña local de demostración |
| --- | --- | --- |
| user1 | `integrante1@cv.local` | `124` |
| user2 | `integrante2@cv.local` | `125` |

Los nombres y CV de la semilla son marcadores genéricos, no información del equipo. Actualizar `database/seeders/DatabaseSeeder.php` con los datos autorizados antes de la presentación. En el panel privado se pueden subir fotografías JPG, PNG o WebP de hasta 10 MB.

## Estructura principal

- `app/Models`: usuario, perfil y entidades relacionadas del currículum.
- `app/Http/Controllers/Api`: autenticación, perfiles y CRUD.
- `app/Http/Middleware/JwtMiddleware.php`: validación del token y respuestas 401.
- `database/migrations`: esquema relacional y claves foráneas.
- `database/seeders/DatabaseSeeder.php`: dos cuentas iniciales de demostración; elimina la cuenta de demostración obsoleta del tercer integrante.
- `routes/api.php`: endpoints públicos y protegidos.
- `public/`: páginas HTML, estilos y scripts de consumo de API.
- `docker/entrypoint.sh`, `Dockerfile`, `docker-compose.yml`: arranque, migraciones, seed y persistencia.

## API REST

Todas las respuestas de la API usan JSON. Las rutas privadas requieren `Authorization: Bearer <token>`.

| Método | Endpoint | Acceso | Uso |
| --- | --- | --- | --- |
| `POST` | `/api/login` | Público | Recibe `email` y `password`; entrega JWT. |
| `GET` | `/api/perfiles` | Público | Lista tarjetas de perfiles. |
| `GET` | `/api/perfiles/{id}` | Público | Devuelve el CV completo y sus cursos, habilidades, experiencias y proyectos. |
| `GET` | `/api/cursos` | Público | Lista cursos. |
| `GET` | `/api/me` | JWT | Devuelve la cuenta autenticada y su perfil. |
| `POST` | `/api/logout` | JWT | Invalida el token actual. |
| `PUT` | `/api/perfiles/{id}` | JWT + propietario | Actualiza los datos del perfil propio. |
| `POST` | `/api/perfiles/{id}/foto` | JWT + propietario | Sube una fotografía JPG, PNG o WebP de hasta 10 MB. |
| `POST` | `/api/{cursos,habilidades,experiencias,proyectos}` | JWT | Crea un registro en el perfil autenticado. |
| `PUT` | `/api/{recurso}/{id}` | JWT + propietario | Actualiza un registro propio. |
| `DELETE` | `/api/{recurso}/{id}` | JWT + propietario | Elimina un registro propio. |

Para probar el login:

```sh
curl -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d '{"email":"integrante1@cv.local","password":"124"}'
```

Usar el `token` de la respuesta como `Authorization: Bearer <token>`. El frontend lo guarda en `localStorage` bajo la clave `jwt`, lo adjunta a solicitudes protegidas y lo elimina al cerrar sesión. No se guarda la contraseña en el navegador. El middleware responde 401 para tokens ausentes, inválidos o vencidos y los controladores verifican propiedad antes de actualizar o borrar recursos (403 si pertenecen a otra cuenta).

## Inteligencia artificial

Se utilizó ChatGPT como apoyo para generar y revisar el esqueleto, las migraciones, rutas, controladores, componentes HTML/CSS/JavaScript y la documentación. El equipo debe revisar, comprender y poder explicar el código y las decisiones técnicas antes de la defensa.
