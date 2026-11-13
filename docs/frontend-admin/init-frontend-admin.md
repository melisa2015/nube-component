# docs/init-frontend-admin.md

## Introducción y objetivo del documento
Este documento constituye una auditoría técnica y documentación inicial del proyecto **Frontend Admin**, un panel de administración React + Vite utilizado para configurar carruseles y banners en TiendaNube. El objetivo es describir la arquitectura, tecnologías, dependencias, scripts y convenciones del proyecto para que otros desarrolladores comprendan el entorno tecnológico y puedan trabajar de manera eficiente.

## Resumen general del proyecto
- **Tipo**: Aplicación web administrativa (SPA) en React.
- **Puerto**: 5173 (Vite dev server).
- **Funcionalidad principal**: Configuración de carruseles/banners, gestión de hash global, integración con APIs externas (BrainDW, TiendaNube) y consumo de datos mediante `@tiendanube/nexo`.
- **Arquitectura**: Separación clara entre presentación (componentes, páginas), lógica de negocio (hooks, servicios) y acceso a datos (axios, nexo).
- **Dependencias**: Usa `@nimbus-ds/*` para UI, `react-router-dom` para navegación, `axios` para comunicación HTTP, `i18next` para internacionalización.

## Stack tecnológico
| Categoría | Tecnologías |
|-----------|-------------|
| **Framework** | React 18.2.0 |
| **Bundler / Build** | Vite 4.4.5 |
| **Lenguaje** | TypeScript 5.0.2 (ES2020) |
| **UI Componentes** | @nimbus-ds/components, @nimbus-ds/patterns, @nimbus-ds/icons, @nimbus-ds/tokens, @nimbus-ds/styles |
| **Enrutamiento** | react-router-dom 6.15.0 |
| **HTTP Client** | axios 1.4.0 |
| **i18n** | i18next 23.4.5, i18next-browser-languagedetector 7.1.0 |
| **Web Worker (nube-sdk-carousel)** | Web Worker API (no DOM) |
| **Estado global** | React Context (DarkModeContext), custom `useFetch` hook, `@tiendanube/nexo` for TiendaNube integration |
| **Testing** | No test files found in `src/`; testing not directly part of this package. |
| **Lint / Quality** | ESLint 8.45.0, eslint-plugin-react-hooks, eslint-plugin-react-refresh, max-warnings 0 |
| **Otros** | Vite-plugin-svgr, vite-plugin-node-polyfills, @dnd-kit/* (drag-and-drop) |

## Tecnologías y versiones
- **React**: 18.2.0
- **Vite**: 4.4.5
- **TypeScript**: 5.0.2
- **Node.js**: >=16.14 (según engines)
- **Yarn**: 3.2.2 (workspace manager)
- **Nimbus DS**: 5.59.0 (components), 1.35.1 (patterns), 9.65.0 (styles), 9.6.0 (tokens), 1.24.0 (icons)

## Dependencias de producción
```json
{
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "@dnd-kit/utilities": "^3.2.2",
  "@nimbus-ds/components": "^5.59.0",
  "@nimbus-ds/icons": "^1.24.0",
  "@nimbus-ds/patterns": "^1.35.1",
  "@nimbus-ds/styles": "^9.65.0",
  "@nimbus-ds/tokens": "^9.6.0",
  "@tanstack/react-virtual": "^3.14.5",
  "@tiendanube/nexo": "1.0.0-rc.7",
  "@uiw/react-color": "^2.10.3",
  "axios": "^1.4.0",
  "i18next": "^23.4.5",
  "i18next-browser-languagedetector": "^7.1.0",
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-i18next": "^13.2.0",
  "react-router-dom": "^6.15.0",
  "webfontloader": "^1.6.28"
}
```

## Dependencias de desarrollo
```json
{
  "@types/react": "^18.2.15",
  "@types/react-color": "^3.0.13",
  "@types/react-dom": "^18.2.7",
  "@types/webfontloader": "^1.6.38",
  "@typescript-eslint/eslint-plugin": "^6.0.0",
  "@typescript-eslint/parser": "^6.0.0",
  "eslint": "^8.45.0",
  "eslint-plugin-react-hooks": "^4.6.0",
  "eslint-plugin-react-refresh": "^0.4.3",
  "typescript": "^5.0.2",
  "vite": "^4.4.5",
  "vite-plugin-node-polyfills": "^0.11.3",
  "vite-plugin-svgr": "^3.2.0"
}
```

## Scripts y comandos disponibles
| Script | Descripción |
|--------|-------------|
| `yarn start:frontend` | Inicia el dev server de Vite (`vite`) en modo desarrollo. |
| `yarn dev:all` | Ejecuta simultáneamente `yarn start:frontend` y `npm run dev` dentro de `nube-sdk-carousel` (puerto 8080). |
| `yarn build:production` | Construye la versión de producción para todo el workspace. |
| `yarn verify` | Ejecuta verificaciones pre‑deployment (scripts personalizados). |
| `yarn lint` | Linter (ESLint) con reglas estrictas (`max-warnings 0`). |
| `yarn preview` | Previsualiza la build de producción localmente (`vite preview`). |

## Arquitectura y organización del proyecto
- **Capas**:
  - **Presentación**: componentes UI (`src/components`), páginas (`src/pages`), layouts (`src/app/Layout`).
  - **Lógica de negocio**: hooks personalizados (`src/hooks`), servicios (`src/services` importados desde `nube-sdk-carousel`), utilidades (`src/utils`).
  - **Acceso a datos**: instancia `axios` (`src/app/Axios/Axios.ts`), integración con `@tiendanube/nexo`.
  - **Estado global**: Context API (`DarkModeContext`), gestión de estado mediante `useState` y `useFetch`.
- **Patrones**: 
  - **Componentes funcionales** con hooks.
  - **Alias de rutas** `@/` → `src/` (configurado en `vite.config.ts`).
  - **Uso de patrones** de Nimbus DS (`Layout`, `Page`, `Tabs`, etc.).
- **Convenciones de carpetas**:
  - `src/app/`: componentes de alto nivel y proveedores (DarkMode, NexoClient, etc.).
  - `src/pages/`: páginas de la aplicación (ej. `Slider`).
  - `src/hooks/`: hooks reutilizables (`useFetch`, `useDarkMode`, `useWindowWidth`).
  - `src/services/`: wrappers de API (principalmente en `nube-sdk-carousel` pero importados).
  - `src/utils/`: helpers genéricos (`fetchWithTimeout`, `formatPrice`, etc.).

## Estructura de directorios (árbol)
```
frontend/
├─ src/
│  ├─ app/
│  │   ├─ App.tsx
│  │   ├─ Axios/
│  │   ├─ DarkModeProvider/
│  │   ├─ I18n/
│  │   ├─ Layout/
│  │   ├─ NexoClient/
│  │   ├─ NexoSyncRoute/
│  │   ├─ Router/
│  │   ├─ StrategyDataProvider/
│  │   └─ StrategyForm/
│  ├─ components/
│  │   ├─ HelpTooltip/
│  │   └─ index.ts
│  ├─ hooks/
│  │   ├─ useDarkMode/
│  │   ├─ useFetch/
│  │   └─ useWindowWidth/
│  ├─ pages/
│  │   ├─ index.ts
│  │   └─ Slider/
│  │       ├─ components/
│  │       ├─ dataprovider/
│  │       ├─ index.ts
│  │       ├─ Slider.module.css
│  │       ├─ Slider.tsx
│  │       ├─ slider.types.ts
│  │       └─ utils/
│  ├─ services/   (importados desde nube-sdk-carousel)
│  ├─ styles/
│  │   └─ main.css
│  ├─ types.ts
│  └─ main.tsx
├─ .env
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

## Configuración de build y desarrollo
- **Vite** se configura en `vite.config.ts` con alias `@` que apunta a `src/`.
- **TypeScript** usa `tsconfig.json` con `strict` mode, `jsx: "react-jsx"` y `noEmit: true` (build handled by Vite).
- **Build** se realiza con `vite build` (genera `dist/`), y también se ejecuta `tsc` como paso previo en el script `"build"` del `package.json`.
- **Variables de entorno**: `.env` contiene `VITE_API_BASE_URL` (ej. `http://localhost:3000/api/tiendanube`) y `VITE_CLIENT_ID`.

## Sistema de estilos y componentes visuales
- **Estilo**: Se utiliza el design system **@nimbus-ds** (Nuvemshop Design System) para todos los componentes UI.
- **Componentes**: `Layout`, `Page`, `Tabs`, `Card`, `Input`, `Button`, `Spinner`, `Alert`, entre otros.
- **Tema**: `ThemeProvider` de `@nimbus-ds/styles` permite cambiar entre temas (`base`, `currentTheme` futuro).
- **Iconografía**: `@nimbus-ds/icons` provee íconos SVG integrados.

## Enrutamiento y navegación
- **Biblioteca**: `react-router-dom@6`.
- **Rutas definidas** en `src/app/Router/Router.tsx`:
  ```tsx
  <Routes>
    <Route path="/" element={<Slider />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
  ```
- **Navegación**: Uso de `<BrowserRouter>` en `App.tsx`; los componentes de página son cargados de forma dinámica.

## Administración del estado
- **Tema oscuro**: gestionado mediante `DarkModeContext` (localStorage + `prefers-color-scheme`).
- **Datos de configuración**: `useFetch` hook gestiona peticiones a `/setting/init` y `/admin/init/setting`.
- **Estado global**: mayor parte del estado se maneja en componentes mediante `useState`; no se observa un store global (Redux, Zustand, etc.) en este paquete.

## Formularios y validaciones
- **Componentes**: `@nimbus-ds/components` provee `Input`, `Select`, `Button`, etc.
- **Validación**: No se detecta una librería de validación dedicada (ej. Yup, Formik). La validación parece ser manual dentro de los handlers de los componentes.

## Comunicación con APIs y servicios externos
- **Base URL**: `VITE_API_BASE_URL` (ej. `http://localhost:3000/api/tiendanube`).
- **Instancia axios**: creada en `src/app/Axios/Axios.ts` con interceptor que agrega el token JWT (`getSessionToken`) o usa `VITE_DEV_JWT` en modo local.
- **Endpoints usados**:
  - `GET /setting/init` → obtiene configuración inicial (hash).
  - `POST /admin/init/setting` → guarda la configuración del hash.
- **Manejo de errores**: el `useFetch` hook centraliza la lógica de petición y manejo de errores, devolviendo `content` y `statusCode`.

## Autenticación y autorización
- **Mecanismo**: `getSessionToken` de `@tiendanube/nexo` se invoca para obtener un token JWT que se envía en el encabezado `Authorization: Bearer <token>`.
- **Modo local**: la variable de entorno `VITE_DEV_JWT` permite saltar el handshake del iframe de TiendaNube y usar un token estático en desarrollo.
- **Protección**: la lógica de autorización está centralizada en el interceptor de axios; los componentes pueden comprobar la conexión mediante `connect(nexo)` y `iAmReady`.

## Calidad de código y herramientas de desarrollo
- **Tipado**: TypeScript estricto (`strict: true`), con reglas de lint que impiden código no usado y advertencias.
- **Lint**: `eslint` con plugins `react-hooks` y `react-refresh`; configurado para fallar si hay warnings (`max-warnings 0`).
- **Formato**: No se evidencia configuración explícita de Prettier, pero ESLint puede formatear según reglas.
- **CI/CD**: Los scripts `verify` y `build:production` son utilizados en pipelines de despliegue.

## Testing
- **Cobertura**: No se encontraron archivos de pruebas (`*.test.*`) dentro de `src/` ni directorios de tests específicos. La ausencia sugiere que el testing está gestionado en otro paquete o aún no está implementado.

## Variables de entorno y configuración
- **Archivo**: `.env` en la raíz del paquete `frontend/`.
- **Variables**:
  - `VITE_API_BASE_URL`: URL base de la API externa (ej. `http://localhost:3000/api/tiendanube`).
  - `VITE_CLIENT_ID`: identificador del cliente (valor numérico).
  - `VITE_DEV_JWT`: bandera para modo desarrollo que permite usar un token estático y evitar el handshake del iframe.

## Convenciones y patrones identificados
- **Nomenclatura de carpetas**: uso de `PascalCase` para componentes y páginas, `camelCase` para hooks y utilidades.
- **Alias de importación**: `@/` → `src/` (configurado en `vite.config.ts`), facilita rutas absolutas.
- **Patrones UI**: adopción de los patrones de componentes de Nimbus DS (`Layout`, `Page`, `Tabs`, `Card`).
- **Hooks reutilizables**: `useFetch` abstrae la lógica de peticiones HTTP; `useDarkMode` y `useWindowWidth` son hooks de propósito general.
- **Manejo de estado**: se prefiere el uso de Context API sobre soluciones externas de estado.

## Consideraciones técnicas relevantes
- **Dependencia de iframe**: la integración con `@tiendanube/nexo` requiere un iframe padre que responda al handshake; en modo local (`VITE_DEV_JWT`) se simula la conexión.
- **Puerto fijo**: `nube-sdk-carousel` corre en el puerto 8080, el cual debe coincidir con la configuración del Partner Portal.
- **Salida de build**: debe ser ESM (`format: 'es'`) y generar `dist/main.min.js` para consumo en Web Worker.
- **Variables sensibles**: no se almacenan credenciales ni tokens en archivos de configuración; se usan variables de entorno y se obtienen dinámicamente en tiempo de ejecución.

## Resumen final del entorno tecnológico
- **Framework**: React 18.2.0 + Vite 4.4.5.
- **Lenguaje**: TypeScript 5.0.2 (ES2020).
- **UI**: @nimbus-ds/component library (patterns, styles, tokens, icons).
- **Enrutamiento**: react-router-dom 6.
- **HTTP**: axios con interceptor de token.
- **i18n**: i18next + language detector.
- **Estado**: Context API + custom hooks.
- **Testing**: ausente en este paquete.
- **Calidad**: ESLint estricto, TypeScript strict, sin Prettier explícito.
- **Despliegue**: build con Vite → `dist/`; salida ESM para Web Worker.

---
*Documento generado el 2025-11-09. Información basada en archivos `package.json`, `vite.config.ts`, `tsconfig.json`, `.env` y código fuente visible en el repositorio.*