<div align="center">
  <img src="frontend/public/images/cybermetal-hero.jpg" alt="Ilustración cyber-metal de una guitarrista frente a una luna roja y una ciudad futurista." width="100%" />
  <br /><br />
  <img src="frontend/public/favicon.svg" alt="Insignia HM de El Heavy Metal" width="62" height="62" />
  <h1>EL HEAVY METAL</h1>
  <p><strong>Historia · Riffs · Escena</strong></p>
  <p>Una guía interactiva en español para descubrir bandas, discos, subgéneros y música nueva.</p>
  <p>
    <img src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white" alt="Node.js 22.12 o superior" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=111111" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
    <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" />
  </p>
</div>

---

## El proyecto

El Heavy Metal es una aplicación web responsive para explorar la historia y las escenas del metal, guardar descubrimientos y buscar vistas previas de canciones. La interfaz mezcla una estética cyber-metal futurista con ilustración inspirada en anime.

> La portada es una ilustración del proyecto. Las insignias de bandas son diseños vectoriales originales y **no** son logotipos oficiales.

### Qué puedes hacer

- **Explorar 30 bandas representativas**, con insignias originales; seis grupos españoles también están en «Metal español».
- Recorrer secciones de bandas, álbumes, subgéneros y escena española, con filtro de búsqueda.
- Consultar el **iTunes Search API** para encontrar canciones, escuchar las vistas previas disponibles y abrir la ficha de Apple.
- Guardar favoritos en este navegador.
- Crear una cuenta e iniciar sesión para acceder a las funciones de usuario.
- Usar el sitio con navegación por teclado y una interfaz adaptable a móvil.

### Identidad visual

El favicon vectorial está en [`frontend/public/favicon.svg`](frontend/public/favicon.svg); también se incluyen un [favicon PNG de 32 × 32](frontend/public/favicon-32.png) y un [icono de pantalla de inicio de 180 × 180](frontend/public/apple-touch-icon.png). La ilustración de portada se encuentra en `frontend/public/images/cybermetal-hero.jpg`.

## Tecnologías

- **Frontend:** React 19, React Router y Vite.
- **API:** Node.js y Express.
- **Datos y cuentas:** PostgreSQL y autenticación con JWT.
- **Música:** iTunes Search API pública; no hace falta una clave privada.
- **Desarrollo y despliegue local:** Docker Compose.

## Arrancar con Docker

Requisitos: Git, Docker Engine y Docker Compose. Desde una terminal:

```bash
git clone --depth 1 --branch main https://github.com/urukaisk-maker/el-heavy-metal.git
cd el-heavy-metal
docker compose up --build
```

Abre [http://localhost:8080](http://localhost:8080). Docker construye la aplicación y levanta la API y PostgreSQL; la base de datos persiste en un volumen. Si tu usuario no tiene permiso para usar Docker, ejecuta los comandos con `sudo`.

Para detener los contenedores, usa `Ctrl+C` en la terminal o ejecuta:

```bash
docker compose down
```

## Desarrollo sin Docker

Necesitas **Node.js 22.12 o posterior** y PostgreSQL. Crea la base `heavy_metal`, copia `.env.example` a `backend/.env` y configura `DATABASE_URL` y `JWT_SECRET` con valores locales.

Instala dependencias y ejecuta las pruebas:

```bash
npm ci --prefix backend
npm ci --prefix frontend
make test
```

Arranca los servicios en dos terminales, desde la raíz del repositorio:

```bash
# Terminal 1 — API
npm --prefix backend start
```

```bash
# Terminal 2 — interfaz de desarrollo
npm --prefix frontend start
```

Vite estará disponible en [http://localhost:3000](http://localhost:3000) y enviará las solicitudes `/api` al backend local.

## Despliegue en Render

El archivo `render.yaml` prepara un servicio web que compila la interfaz y la sirve desde la API. Crea una base PostgreSQL en Render (o en otro proveedor), configura `DATABASE_URL` en el servicio y despliega el Blueprint. Render genera `JWT_SECRET`; configura `DATABASE_SSL=true` si el proveedor requiere TLS.

## Comandos

| Comando | Acción |
| --- | --- |
| `make install` | Instala las dependencias de backend y frontend. |
| `make build` | Genera la compilación de producción de la interfaz. |
| `make test` | Ejecuta las pruebas del backend y del catálogo de bandas. |
| `make docker-up` | Construye y arranca el entorno local. |
| `make docker-down` | Detiene los contenedores. |

## Seguridad y datos

- No guardes ni publiques archivos `.env`, claves ni contraseñas.
- La API requiere `DATABASE_URL` y un `JWT_SECRET` seguro de al menos 32 bytes.
- Las contraseñas se almacenan con bcrypt; los errores internos de PostgreSQL no se exponen.
- Las rutas de autenticación y búsqueda musical tienen límites de peticiones.
- Las vistas previas y enlaces musicales dependen de la disponibilidad de Apple; el proyecto no aloja canciones completas.
- Las insignias son ilustraciones originales y no representan marcas oficiales de las bandas.
