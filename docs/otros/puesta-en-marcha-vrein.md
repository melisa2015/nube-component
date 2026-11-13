# Puesta en marcha del entorno

## Requisitos

- Docker Desktop (backend WSL2 en Windows)

## 1. Variables de entorno

Copiar y completar:

- `api/.env.example` → `api/.env`
- `nube-sdk-carousel/.env.example` → `nube-sdk-carousel/.env`

`api/.env`:

```
CLIENT_ID=
CLIENT_SECRET=
CLIENT_EMAIL=
TIENDANUBE_API_URL=https://api.tiendanube.com/v1
TIENDANUBE_AUTENTICATION_URL=https://www.tiendanube.com/apps/authorize/token
VREIN_TRACKING=
VREIN_METRICAS=
VREIN_PERSISTENCIA=
HASHEXPRESS=
KEYEXPRESS=
PORT=7200
```

`CLIENT_ID` y `CLIENT_SECRET` deben pertenecer a la misma app registrada en el Partner Portal que se use en el paso 5. Un mismatch produce `invalid_grant` al canjear el `code`.

`nube-sdk-carousel/.env`:

```
VITE_API_BASE_URL=http://localhost:7200
```

`frontend` no usa `.env`; `VITE_CLIENT_ID` y `VITE_API_BASE_URL` están seteados en `docker-compose.yml`.

## 2. Levantar los servicios

```
docker compose up -d --build
```

| Servicio | Puerto |
|---|---|
| postgres | 5432 |
| api | 7200 |
| nube-sdk-carousel | 8080 (fijo — coincide con la config del Partner Portal) |
| frontend | 5173 |

Postgres aplica `api/src/db/schema.sql` automáticamente en el primer arranque.

## 3. Migración de datos existentes (si aplica)

```
docker compose exec api npx ts-node -r tsconfig-paths/register src/db/migrate-from-json.ts
```

Idempotente, se puede repetir sin duplicar.

## 4. Configuración en el Partner Portal de TiendaNube

- Scripts → Modo de desarrollo → URL de desarrollo: `http://localhost:8080/src/main.tsx`
- Configuración → URL de redirección post-instalación: `http://localhost:7200/auth/install`
- Webhooks a registrar:
  - `{API_URL}/webhooks/store/redact`
  - `{API_URL}/webhooks/customers/redact`
  - `{API_URL}/webhooks/customers/data_request`
  - `{API_URL}/webhooks/app/uninstalled`
- Scopes: `read_products` únicamente. Quitar `write_products` y `write_scripts` si están habilitados.

## 5. Instalación en la tienda de prueba

```
https://www.tiendanube.com/apps/{APP_ID}/authorize
```

## 6. Verificación

```
docker compose logs -f api
```

```
GET http://localhost:7200/slider/configuraciones/public?store_id={store_id}
```

Debe responder 200.

## Operación

- Dependencia nueva en un `package.json`: `docker compose exec <servicio> npm install <paquete>` — `docker compose up -d --build` no alcanza, el volumen de `node_modules` persiste entre rebuilds.
- Cambio en un `.env`: `docker compose up -d --force-recreate <servicio>` — `restart` no relee `env_file`.
- Acceso a base de datos: `docker compose exec postgres psql -U vrein -d vrein_carousel`

## Pendiente

- Rotar `CLIENT_SECRET` (TiendaNube) y `KEYEXPRESS` (BrainDW) — estuvieron commiteados en el historial de git.
- Deploy de `api/` y `frontend/` con HTTPS real; actualizar las URLs del punto 4 y Postgres gestionado en producción.
