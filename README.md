# El Heavy Metal

Guía interactiva en español para explorar bandas, discos, subgéneros y la escena del heavy metal, ahora con una búsqueda musical en tiempo real y una estética cyber-metal inspirada en anime. La sección **Bandas** reúne 30 grupos de distintas escenas y estilos; cada uno tiene una insignia vectorial original, no oficial.

## Música: API y vistas previas

La página **Música** consulta el iTunes Search API desde la API del backend (`GET /api/music/search?q=Iron%20Maiden`). No requiere una clave privada. Muestra resultados, carátulas, enlaces a Apple Music y las vistas previas que Apple tenga disponibles (normalmente fragmentos breves); no aloja ni reproduce canciones completas. El endpoint limita la longitud de la consulta y las peticiones, valida los dominios multimedia permitidos y mantiene una caché breve de hasta 100 búsquedas durante dos minutos.

## Ejecutar en Garuda Linux u otro equipo con Docker

Con Docker Engine, Docker Compose y Git instalados, clona la versión publicada y arranca los servicios:

```bash
git clone --depth 1 --branch main https://github.com/urukaisk-maker/el-heavy-metal.git el-heavy-metal
cd el-heavy-metal
sudo docker compose up --build
```

Abre [http://localhost:8080](http://localhost:8080). La primera ejecución construye la web y arranca la API y PostgreSQL. Mantén esa terminal abierta mientras uses la aplicación; `Ctrl+C` detiene los servicios. La base de datos persiste en un volumen de Docker. Para parar contenedores después, ejecuta `sudo docker compose down`.

## Desarrollo sin Docker

Necesitas Node.js 22.12 o posterior y PostgreSQL. Crea una base `heavy_metal`, copia `.env.example` a `backend/.env` y adapta `DATABASE_URL` y `JWT_SECRET`. Instala dependencias y verifica:

```bash
npm ci --prefix backend
npm ci --prefix frontend
make test
```

En dos terminales desde la raíz del proyecto:

```bash
# Terminal 1: API
npm --prefix backend start
```

```bash
# Terminal 2: web Vite; el proxy /api apunta al puerto 5000
npm --prefix frontend start
```

La web de desarrollo se sirve en [http://localhost:3000](http://localhost:3000).

## Despliegue en Render

`render.yaml` prepara un único servicio web que compila la web y la sirve desde la API. Para publicarlo, crea una base PostgreSQL en Render u otro proveedor, configura `DATABASE_URL` en el servicio y despliega el Blueprint. Render genera `JWT_SECRET`; ajusta `DATABASE_SSL=true` si tu proveedor exige TLS. La conexión de Render se configura en el panel del proveedor, nunca en el código ni en el chat.

## Comandos útiles

- `make install` — instala dependencias.
- `make build` — compila la web de producción.
- `make test` — ejecuta las pruebas del backend y del catálogo de bandas.
- `make docker-up` — construye y arranca el entorno local.

## Seguridad

- No se versionan `.env`, claves ni contraseñas.
- La API requiere `DATABASE_URL` y un `JWT_SECRET` de al menos 32 bytes.
- Las contraseñas se guardan con bcrypt; los errores no revelan mensajes internos de PostgreSQL.
- `/api/auth` y `/api/music` tienen límites de peticiones; Helmet permite los recursos multimedia necesarios del proveedor musical.
- En producción la web y la API comparten origen y el navegador no usa URLs de `localhost`.
