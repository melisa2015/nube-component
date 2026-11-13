# Infraestructura del proyecto — guía de entorno

Última actualización: 2026-08-20. Describe el entorno de desarrollo local (Docker + Postgres + los tres servicios de la app) y los requisitos de configuración externa en el Partner Portal de TiendaNube.

---

## Acción pendiente — secretos en el historial de git

`api/.env` y `frontend/.env` estuvieron trackeados por git en algún momento del proyecto, con secretos reales (`CLIENT_SECRET`, `KEYEXPRESS`, etc.) commiteados. Ya se sacaron del tracking hacia adelante (`.gitignore` actualizado + `git rm --cached`), pero el historial previo del repositorio todavía contiene esos valores.

Pendiente, a coordinar con el equipo:
1. **Rotar los secretos que estuvieron expuestos**: `CLIENT_SECRET` de la app en el Partner Portal de TiendaNube, y `KEYEXPRESS` (integración con BrainDW). Sacar el tracking hacia adelante no invalida los valores que ya quedaron en commits anteriores.
2. Confirmar que ningún otro clon del repositorio (branches de integraciones con otras plataformas que comparten el mismo remoto) tenga el mismo problema.

---

## 1. Requisitos

Solo **Docker Desktop** (backend WSL2 en Windows). No hace falta Node instalado en la máquina — todo corre dentro de los containers.

## 2. Arquitectura de servicios

Se levantan con un solo `docker-compose.yml` en la raíz del repositorio:

| Servicio | Puerto | Descripción |
|---|---|---|
| `postgres` | 5432 | Base de datos — reemplaza al archivo `db.json`/lowdb usado anteriormente |
| `api` | 7200 | Backend Express — OAuth, endpoints públicos del carousel, webhooks LGPD, tracking |
| `nube-sdk-carousel` | **8080 (fijo)** | Widget NubeSDK inyectado en el storefront |
| `frontend` | 5173 | Panel de administración embebido (Nexo/App Bridge) |

El puerto 8080 de `nube-sdk-carousel` no es arbitrario: está configurado como "URL de desarrollo" del script en el Partner Portal de TiendaNube. Cambiarlo acá requiere actualizarlo también ahí.

## 3. Levantar el entorno

```bash
docker compose up -d --build
```

Levanta los cuatro servicios. En el primer arranque, Postgres ejecuta automáticamente `api/src/db/schema.sql` (crea las tablas) porque el volumen de datos está vacío.

```bash
docker compose logs -f       # logs en vivo
docker compose down          # apaga los servicios sin borrar datos
```

## 4. Variables de entorno

### `api/.env`

No versionado — cada entorno arma el propio a partir de `api/.env.example`.

| Variable | Descripción |
|---|---|
| `CLIENT_ID` | App ID de la app en el Partner Portal. Debe coincidir con la app usada para instalar (`tiendanube.com/apps/{APP_ID}/authorize`) |
| `CLIENT_SECRET` | Secreto de esa misma app (Partner Portal → Resumen → "Llaves de acceso") |
| `CLIENT_EMAIL` | Email usado en el header `User-Agent` de las llamadas a la API de TiendaNube |
| `TIENDANUBE_API_URL` | Base URL de la API de TiendaNube (`https://api.tiendanube.com/v1`) |
| `TIENDANUBE_AUTENTICATION_URL` | Endpoint de intercambio de token OAuth (`https://www.tiendanube.com/apps/authorize/token`) |
| `VREIN_TRACKING` | Base URL del tracking de sliders/recomendaciones (BrainDW) |
| `VREIN_METRICAS` | Base URL de métricas de impresión/click/cart (BrainDW) |
| `VREIN_PERSISTENCIA` | Base URL del servicio de persistencia de eventos (BrainDW) |
| `HASHEXPRESS` | Hash de fallback, usado solo si una tienda no tiene hash configurado en su panel admin (ver sección 6) |
| `KEYEXPRESS` | Secreto compartido de la integración Vrein↔BrainDW — uno solo para toda la plataforma, no por tienda |

`CLIENT_ID` y `CLIENT_SECRET` deben pertenecer a la misma app registrada en el Partner Portal que se usa para el flujo de instalación. Un mismatch entre ambos produce `invalid_grant: authorization_code doesn't exist or is invalid for the client` al intercambiar el `code` por un token.

El servidor valida al arranque que las variables obligatorias estén presentes; si falta alguna, termina el proceso con un mensaje indicando cuál.

### `nube-sdk-carousel/.env`

| Variable | Valor en desarrollo local |
|---|---|
| `VITE_API_BASE_URL` | `http://localhost:7200` |

### `frontend`

No usa archivo `.env` — las variables se pasan directo en `docker-compose.yml`:

| Variable | Descripción |
|---|---|
| `VITE_CLIENT_ID` | Mismo App ID que `CLIENT_ID` de `api` |
| `VITE_API_BASE_URL` | `http://localhost:7200` |

## 5. Base de datos

Postgres, seis tablas (`credentials`, `slider_configs`, `banner_configs`, `slider_strategy_configs`, `banner_strategy_configs`, `theme_configs`), cada una con una columna `data JSONB` — compatible con la forma que devolvía el archivo `db.json` original — más columnas indexadas (`store_id`, `strategy_type`) para las consultas.

**Migración desde `db.json`** (para levantar un ambiente nuevo a partir de datos existentes):
```bash
docker compose exec api npx ts-node -r tsconfig-paths/register src/db/migrate-from-json.ts
```
Lee `api/db.json` y carga cada colección en su tabla correspondiente. Es idempotente (`ON CONFLICT DO UPDATE`), se puede correr más de una vez sin duplicar datos.

**Acceso directo**: `docker compose exec postgres psql -U vrein -d vrein_carousel`, o un cliente gráfico (DBeaver, pgAdmin) apuntando a `localhost:5432`, base `vrein_carousel`, usuario `vrein` (contraseña en `docker-compose.yml`).

## 6. Hash por tienda

BrainDW no soporta credenciales multi-tenant — la integración usa un único `Origin`/`KEYEXPRESS` para toda la plataforma. La diferenciación entre tiendas se resuelve con el **hash**: Vrein le entrega un hash a cada cliente, el cliente lo carga en su panel admin (`Configuración General` → campo Hash), ese valor se guarda en `slider_strategy_configs`, y de ahí lo leen todos los endpoints de tracking (`renderProductMetrics`, `cartAddMetrics`, `carouselClicMetrics`, etc.).

## 7. Configuración requerida en el Partner Portal de TiendaNube

- **Scripts → Modo de desarrollo → URL de desarrollo**: `http://localhost:8080/src/main.tsx` (desarrollo local del widget).
- **Configuración → URL para redirigir después de la instalación**: debe apuntar a `{API_URL}/auth/install` — en desarrollo local, `http://localhost:7200/auth/install`; en producción, la URL del backend deployado.
- **Webhooks LGPD** (obligatorios para homologación, implementados en el backend, pendiente registrar las URLs en el portal): `{API_URL}/webhooks/store/redact`, `{API_URL}/webhooks/customers/redact`, `{API_URL}/webhooks/customers/data_request`, `{API_URL}/webhooks/app/uninstalled`.
- **Scopes solicitados**: la app únicamente necesita `read_products`. Si el Partner Portal tiene `write_products`/`write_scripts` habilitados, hay que quitarlos — la homologación exige justificar cada scope solicitado, y pedir de más es motivo de rechazo.

## 8. Consideraciones operativas de Docker

1. **Los volúmenes con nombre (`*_node_modules`) persisten entre rebuilds de imagen.** Si se agrega una dependencia nueva a un `package.json`, `docker compose up -d --build` no alcanza — hay que instalar directo en el volumen: `docker compose exec <servicio> npm install <paquete>`.
2. **Cambiar un `.env` requiere recrear el container, no solo reiniciarlo.** `docker compose restart <servicio>` no vuelve a leer `env_file` desde disco. Usar `docker compose up -d --force-recreate <servicio>`.
3. **`nodemon` con bind-mounts en Windows necesita polling.** Configurado vía `legacyWatch: true` en `api/nodemon.json`. Cualquier otro servicio Node con hot-reload que se agregue necesita la misma configuración.

## 9. Pendiente para producción

Lo descripto arriba es el entorno de desarrollo local. Para producción falta:

- Deployar `api/` y `frontend/` en un hosting con HTTPS real (Vercel, Railway, VPS propio) — hoy ambos corren únicamente en local. Las URLs mencionadas en la sección 7 deben apuntar ahí en vez de a `localhost`.
- Postgres gestionado (no el container local de desarrollo), con backups, apuntado por las mismas variables `PG*`.
- Actualizar todas las URLs de la sección 7 de `localhost` a las URLs de producción.
