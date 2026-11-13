# Informe de Auditoría Funcional y Prevención de Regresiones - Frontend Admin

## Alcance y metodología
Se realizó un análisis estático del código fuente del paquete `frontend/` (directorios `src`, archivos TypeScript/JSX) siguiendo la metodología descrita en los documentos de auditoría previos. Se identificaron funcionalidades, flujos, formularios, estados, integraciones con APIs y riesgos de regresión, sin modificar código ni ejecutar operaciones destructivas.

## Inventario de funcionalidades y módulos
- **Funcionalidades principales**: Configuración de hash global, gestión de carruseles, gestión de banners, gestión de modales, visualización de datos.
- **Funcionalidades secundarias**: Tabs de configuración, formularios de estrategia, edición de diseño general, carga y guardado de datos.
- **Módulos**: 
  - `src/pages/Slider` (página principal).
  - `src/components/Slider` (subcomponentes: BannerSection, CarouselSection, ModalSection, DesingGeneral).
  - `src/pages/Slider/dataprovider` (SliderDataProvider, BannersDataProvider, ModalsDataProvider).
  - `src/hooks` (useFetch, useDarkMode).
  - `src/app` (App, Router, DarkModeProvider, NexoClient).
  - `src/utils` (multistrategyconfig, types).

## Descripción de los principales casos de uso
1. **Configurar hash global** – El usuario ingresa un hash en el formulario, se guarda mediante POST `/admin/init/setting`.
2. **Editar carrusel** – Selección de tags, actualización de posición, orden y tipografía mediante forms dentro de CarouselSection.
3. **Configurar banners** – Selección de estrategias y banners en BannerSection, guardado vía POST `/banner/strategies`.
4. **Configurar modales** – Definición de estrategias en ModalSection, guardado vía POST `/modal/strategies`.
5. **Navegación** – Desde la raíz (`/`) se accede a la página Slider; tabs internos permiten cambiar entre General, Carruseles, Banners y Modals.

## Mapeo de flujos de interacción
- **Navegación**: Home (/) → Slider page → Tabs (General, Carruseles, Banners, Modals) → Formularios específicos.
- **Apertura/cierre de modales**: Los modales se abren al seleccionar la pestaña “Modals”; no existen cierres explícitos, se usan componentes de Nimbus que gestionan su propio ciclo.
- **Interacción con botones**: Botón “Guardar” deshabilitado mientras el hash está vacío o mientras se guarda (evita envíos duplicados).
- **Envío de formularios**: Cada formulario llama a `request` (useFetch) que envía datos a los endpoints correspondientes; se muestra mensaje de éxito o error.
- **Operaciones CRUD**: Creación y edición de estrategias y diseños están integrados en los componentes de sección; no hay operaciones de eliminación visibles.

## Evaluación de formularios y validaciones
- **Campos obligatorios**: Hash (en formulario General), datos de estrategia (banners, modales) implícitos.
- **Validaciones**: Validación manual en handlers (p.ej., verificar que el hash no esté vacío antes de habilitar el botón “Guardar”); no se usa una librería de validación formal.
- **Mensajes de error**: Alerts de tipo “danger” con mensajes estáticos (“No se pudo guardar el hash. Intentá de nuevo.”); no hay mensajes dinámicos basados en códigos de error del backend.
- **Prevención de envíos duplicados**: Botón deshabilitado mientras `isSavingHash` o `isSavingDesign` está true.
- **Conservación de datos**: Datos se guardan en estado local (`globalHash`, `config`) y se persisten en el backend; en caso de error, el estado local se mantiene hasta que el usuario reintente.

## Evaluación de estados y escenarios
- **Estado inicial**: Pantalla cargada con “Conectando...” si `isConnect` es false; de lo contrario, muestra la página Slider.
- **Estado de carga**: Spinner y flags `isLoadingHash`, `isLoadingStrategies`, `isLoadingDesign` indican carga de datos.
- **Estado vacío**: Si el hash está vacío, la sección “Carruseles” muestra alerta de error y el botón “Guardar” está deshabilitado.
- **Estado de éxito**: Alertas verdes (“Hash guardado correctamente.”) aparecen tras POST exitoso.
- **Estado de error**: Alertas rojas con mensajes de error; también se registra en consola.
- **Estado deshabilitado**: Botones y campos pueden estar deshabilitados por flags de carga o validación.
- **Datos inexistentes**: Si la API devuelve datos nulos, los componentes muestran mensajes de error o estados vacíos.

## Análisis de integraciones con APIs
- **Endpoints utilizados**:
  - `GET /setting/init` → obtiene configuración inicial (hash).
  - `POST /admin/init/setting` → guarda hash y estado.
  - `GET /slider/strategies` → lista estrategias de carrusel.
  - `POST /slider/strategies/:type` → guarda estrategia.
  - `GET /setting/diseno` → obtiene configuración de diseño.
  - `POST /setting/diseno` → guarda diseño.
  - `GET /banner/strategies` → lista estrategias de banner.
  - `POST /banner/strategies/:type` → guarda estrategia de banner.
  - `GET /modal/strategies` → lista estrategias de modales.
  - `POST /modal/strategies` → guarda estrategia de modal.
- **Manejo de peticiones**: `useFetch` centraliza la lógica de petición, agrega el token JWT mediante el interceptor de `axios` en `src/app/Axios/Axios.ts`.
- **Manejo de errores**: Captura la respuesta del servidor, extrae `message` y `statusCode`, y los propaga como rechazo.
- **Posibles duplicados**: Cada provider (Slider, Banners, Modals) realiza su propia llamada; la lógica de manejo de estado es similar, lo que sugiere duplicación.

## Problemas funcionales detectados (prioridad)
| ID | Prioridad | Descripción | Ubicación | Comportamiento actual | Comportamiento esperado | Evidencia |
|----|-----------|-------------|-----------|----------------------|------------------------|-----------|
| F001 | P0 | DarkModeProvider innecesario | `src/app/DarkModeProvider/DarkModeProvider.tsx` | Provee contexto de modo oscuro que nunca cambia el tema (UI siempre `base`). | Eliminar provider y contexto; UI seguirá usando tema base. | Comentario en archivo y auditoría 1/2/3 indican que no se usa. |
| F002 | P1 | Lógica duplicada en providers de datos | `src/pages/Slider/dataprovider/*.ts` (SliderDataProvider, BannersDataProvider, ModalsDataProvider) | Cada provider implementa su propio `useEffect` y gestión de estado. | Extraer lógica a un hook genérico `useDataProvider`. | Código repetitivo de fetch, setState, manejo de errores. |
| F003 | P2 | Tipos de nomenclatura (typo) | `src/pages/Slider/components/Extras/DesingGeneral.tsx` | Nombre del componente contiene falta de ortografía. | Renombrar a `DesignGeneral` y actualizar imports. | Exportación y uso del componente con nombre erróneo. |
| F004 | P2 | Constantes exportadas de alcance limitado | `src/pages/Slider/utils/strategysconfig.ts` | Constantes como `idCarouselOptions` exportadas pero solo usadas en Formularios de estrategia. | Mover constantes al componente que las usa o eliminarlas. | Importaciones solo en StrategyCarouselForm y StrategyBannerForm. |
| F005 | P3 | Falta de capa de servicios dedicada | `src/hooks/useFetch.ts` y `src/app/Axios/Axios.ts` | Lógica HTTP está dentro del hook y del interceptor; no hay servicios separados. | Crear servicios (ej. SliderService, BannerService) que encapsulen llamadas axios. | Uso de `request` en múltiples providers; difícil de mockear. |
| F006 | P3 | Router demasiado limitado | `src/app/Router/Router.tsx` | Sólo ruta `/` → `Slider`; no hay rutas para otras secciones. | Añadir rutas por dominio (`/settings`, `/carousels`, `/banners`) y cargar con `lazy`. | Sólo una ruta disponible, impide escalar la aplicación. |

## Riesgos potenciales de regresión
- **Eliminación del DarkModeProvider**: Si se elimina sin verificar importaciones, componentes que consumen `DarkModeContext` (p.ej., `useDarkMode` hook) dejarán de compilar.
- **Refactorización de providers**: Cambios en la lógica de fetch pueden introducir errores de estado o fallas de red; falta de pruebas unitarias aumenta riesgo.
- **Renombrado de componentes**: Cambiar nombres de componentes sin actualizar todas las referencias genera errores de compilación.
- **Creación de capa de servicios**: Modificar la arquitectura de `useFetch` y los hooks puede romper la API actual y afectar a múltiples componentes.
- **Reorganización del router**: Cambios en rutas pueden afectar navegación profunda, deep links y la experiencia de usuario; se requieren pruebas de navegación.

## Dependencias entre funcionalidades y componentes
- **Slider page** depende de `CarouselSection`, `BannerSection`, `ModalSection`; cada uno usa su propio `DataProvider` que gestiona estado y llamadas API.
- **DataProviders** comparten la misma lógica de fetch y manejo de estado, lo que indica alta acoplamiento y duplicación.
- **DarkModeContext** se proporciona pero no se consume para cambiar temas; su existencia es redundante y puede generar importaciones innecesarias.
- **useDarkMode** hook importa `DarkModeContext` pero ningún componente parece usarlo para cambiar el tema; su utilidad es limitada.
- **useFetch** es usado por todos los providers; centralizar la lógica de petición en servicios separados facilitaría pruebas y mantenimiento.

## Estado de pruebas existentes y brechas de cobertura
- No se encontraron archivos de pruebas (`*.test.*`) en `src/` ni directorios de tests.
- Cobertura de pruebas: 0%.
- Ausencia de tests unitarios para `useFetch`, `useDarkMode`, y los providers.
- Ausencia de tests de integración para formularios y flujos de navegación.
- No existen tests end‑to‑end (Cypress, Playwright) en el proyecto.

## Casos de uso que requieren documentación adicional
- Flujo completo de configuración del hash global (desde ingreso hasta guardado y persistencia).
- Proceso de creación y edición de carruseles (pasos de selección de tags, actualización de posición, orden y tipografía).
- Flujo de configuración de banners (selección de estrategia, carga de banners, guardado).
- Flujo de configuración de modales (definición de estrategias, guardado, validación).

## Recomendaciones de pruebas para futuras refactorizaciones
1. **Tests unitarios** para `useFetch` y los nuevos servicios de API (mocking de axios).
2. **Tests de integración** para cada `DataProvider` (simular respuestas de API y validar estado).
3. **Tests de componentes** para formularios (validación, envío, mensajes de éxito/error) usando React Testing Library.
4. **Tests end‑to‑end** para flujos de navegación (página Slider, tabs, apertura de modales) con Cypress o Playwright.
5. **Cobertura de código** mínima del 80% en archivos críticos (providers, hooks, componentes de formulario).

## Conclusión general
El frontend admin funciona correctamente pero presenta redundancias arquitectónicas (DarkModeProvider innecesario, lógica duplicada en providers, router limitado) y falta de pruebas automatizadas. Estas cuestiones aumentan la complejidad, dificultan el mantenimiento y elevan el riesgo de regresiones futuras. La implementación de las refactorizaciones sugeridas, junto con una suite de pruebas adecuada, mejorará significativamente la estabilidad, la mantenibilidad y la confiabilidad funcional del proyecto.