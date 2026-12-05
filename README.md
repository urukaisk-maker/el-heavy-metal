# El Heavy Metal

Archivo interactivo en español para descubrir bandas, discos, canciones, subgéneros y escenas del heavy metal. El catálogo es público; crear una cuenta es opcional y se usa únicamente para el acceso de usuario. Los elementos guardados se conservan en el navegador.

## Descargar y ejecutar en tu PC

### Opción sencilla: Docker Desktop

1. Descarga el archivo `el-heavy-metal-actualizado.zip` adjunto a esta conversación y extráelo en tu PC.
2. Instala y abre Docker Desktop.
3. Abre una terminal dentro de la carpeta extraída y ejecuta:
   ```bash
   docker compose up --build
   ```
4. Abre [http://localhost:8080](http://localhost:8080).

La primera ejecución construye la web, inicia la API y crea una base PostgreSQL local. Los datos de la base persisten en un volumen de Docker. Para detenerlo, pulsa `Ctrl+C`; para eliminar los contenedores sin borrar los datos, ejecuta `docker compose down`.

> La clave JWT predeterminada de Docker Compose es solo para desarrollo local. No expongas esta configuración a Internet; define una clave privada mediante la variable `JWT_SECRET` antes de desplegar.

### Sin Docker

Necesitas Node.js 22.12 o posterior y PostgreSQL. Crea una base `heavy_metal`, copia `.env.example` a `backend/.env` y adapta `DATABASE_URL` y `JWT_SECRET`. Después:

```bash
npm ci --prefix backend
npm ci --prefix frontend
npm test --prefix backend
```

Abre dos terminales desde la raíz del proyecto:

```bash
# Terminal 1: API (lee backend/.env)
npm --prefix backend start
```

```bash
# Terminal 2: web de desarrollo
npm --prefix frontend start
```

La web se abre normalmente en [http://localhost:3000](http://localhost:3000) y envía `/api` a la API local del puerto 5000.

## Despliegue en Render

El archivo `render.yaml` deja preparado un servicio web de Render que compila la web y la sirve desde la API en el mismo dominio. Para desplegar:

1. Crea una base PostgreSQL en Render o en otro proveedor y copia su URL de conexión privada.
2. En Render, crea un **Blueprint** a partir de este repositorio y configura `DATABASE_URL` con esa URL.
3. Render genera `JWT_SECRET` automáticamente. Para una base que requiera TLS, cambia `DATABASE_SSL` a `true`; para una conexión privada local al proveedor, déjalo en `false`.
4. Despliega y comprueba `/health`.

No se incluye ni se conecta una base de datos de pago automáticamente. La cuenta de Render, la base de datos y la activación final del despliegue deben configurarse en el panel del proveedor.

## Comandos útiles

- `make install` — instala las dependencias de frontend y backend.
- `make build` — compila la web de producción.
- `make test` — ejecuta las pruebas de validación de la API.
- `make docker-up` — construye e inicia el entorno local completo.

## Seguridad y configuración

- No se versionan `.env`, claves ni contraseñas.
- La API requiere `DATABASE_URL` y un `JWT_SECRET` de al menos 32 bytes.
- Las contraseñas se guardan con bcrypt; los errores no exponen mensajes internos de base de datos.
- `/api/auth` aplica límite de intentos y Helmet añade cabeceras de seguridad.
- La web se sirve desde el mismo origen que la API en producción, sin URLs de `localhost` en el navegador.
