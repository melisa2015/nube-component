# Auditoría UI/UX y propuesta de rediseño — Panel administrativo de configuraciones (frontend/)

**Alcance:** paquete `frontend/` (React + Vite + Nimbus DS), panel de administración para configurar carruseles, banners y modales de recomendaciones Vrein dentro de TiendaNube.

**Restricción respetada:** este documento solo describe el estado actual y propone una arquitectura. No se modifica código, rutas, APIs, contratos, servicios, modelos de datos ni se elimina funcionalidad. Se espera aprobación antes de iniciar la implementación.

---

## A. Resumen ejecutivo

### Estado actual del frontend

- **Stack:** React 18.2 + TypeScript 5 + Vite 4. Sistema de diseño `@nimbus-ds` (components, styles, tokens, icons, patterns). `react-router-dom` v6 para enrutamiento. `axios` con interceptor de token de Nexo (TiendaNube). `i18next` (idiomas es-AR y pt-br). `@uiw/react-color` para selectores de color. `@dnd-kit` (vía `@nimbus-ds/patterns`) para ordenamiento de elementos de card.
- **Entrada:** `src/main.tsx` → `src/app/App.tsx` → `src/app/Router/Router.tsx`.
- **Rutas:** una sola ruta funcional. `Router.tsx:7` renderiza `<Slider />` para `/`; `*` redirige a `/`. No existe layout con menú lateral ni rutas por sección.
- **Página única:** `src/pages/Slider/Slider.tsx` concentra toda la funcionalidad: validación del hash, carruseles, banners, modales y diseño visual, todo dentro de pestañas (`Tabs`) anidadas hasta 3 niveles.
- **Endpoints conservados (sin cambios propuestos):** `GET /setting/init`, `POST /admin/init/setting`, `GET/POST /slider/strategies/*`, `GET/POST /banner/strategies/*`, `POST /modal/strategies`, `POST /setting/diseno`.

### Principales problemas detectados

1. **El hash (requisito de acceso) es una pestaña permanente**, mezclada con tareas administrativas (`Slider.tsx:74`). No es un gate de acceso independiente.
2. **La pestaña "Carruseles y Banners" incluye Modals** (`Slider.tsx:123-137`), nombre ambiguo que no refleja su contenido.
3. **Contenido y diseño visual mezclados** en carruseles (`Carousel.tsx:116-185`: pestañas "Estrategias" y "Diseño generales" al mismo nivel). Banners y modales no tienen sección de diseño visual.
4. **Sin layout administrativo ni menú lateral**: navegación solo por pestañas anidadas en una página.
5. **Patrones de guardado inconsistentes**: guardado por estrategia (botón propio en cada `Strategy*Form`) vs. guardado global de diseño (un botón en `DesingGeneral.tsx`).
6. **Componentes duplicados**: `StrategyCarouselForm.tsx`, `StrategyBannerForm.tsx`, `StrategyModalForm.tsx` comparten ~70 % de estructura (toggle, guardado, alertas, selects).
7. **Estados de carga/éxito/error dispersos** en cada formulario, sin componente compartido de feedback.
8. **Acceso directo al DOM** en `ColorSwatchPicker.tsx:41` (`document.activeElement?.blur()`), acoplo frágil si el componente se reutiliza fuera del navegador.

Todos los hallazgos están verificados contra archivos reales del repositorio (rutas citadas). No se asume comportamiento de backend más allá de los contratos visibles en los data providers.

---

## B. Hallazgos de la auditoría

| # | Problema u oportunidad | Evidencia en el código | Impacto UX/UI | Severidad | Recomendación |
|---|------------------------|------------------------|---------------|-----------|---------------|
| 1 | Hash como pestaña permanente en lugar de pantalla de acceso | `Slider.tsx:74` `Tabs.Item label="Configuración General"` | El requisito previo de acceso se confunde con una tarea administrativa editable cualquiera | Alta | Pantalla independiente de validación de acceso (gateway) antes del panel; tras validar, el hash pasa a "Configuración general" como dato editable |
| 2 | Pestaña "Carruseles y Banners" incluye Modals | `Slider.tsx:123-137` agrupa `CarouselSection`, `BannerSection`, `ModalSection` bajo nombre que omite modales | Navegación ambigua; el usuario no encuentra modales bajo ese nombre | Alta | Renombrar a "Contenido y recomendaciones" o separar en ítems de menú lateral |
| 3 | Contenido y diseño visual mezclados en carruseles | `Carousel.tsx:116-185` pestañas "Estrategias" (slots) + "Diseño generales" (colores/tipografía) mismo nivel | El administrador no distingue dónde configura qué se muestra vs. cómo se ve | Alta | Separar "Contenido y recomendaciones" de "Personalización visual" en secciones de nivel superior |
| 4 | Banners y modales sin sección de diseño visual | `Banner.tsx`, `Modal.tsx` solo renderizan estrategia; no existen pestañas de diseño para ellos | Inconsistencia funcional: solo carruseles admiten personalización visual | Media | Agregar sub-secciones de diseño visual para banners y modales (si el backend las soporta) o dejar claro que solo aplica a carruseles |
| 5 | Componentes de estrategia duplicados | `StrategyCarouselForm.tsx`, `StrategyBannerForm.tsx`, `StrategyModalForm.tsx` comparten ~70 % de estructura | Mantenimiento difícil; un cambio de patrón de guardar se replica en 3 archivos | Media | Extraer componente base `StrategyForm` común con variaciones por tipo |
| 6 | Sin layout administrativo ni menú lateral | `Router.tsx:7` ruta única; `Slider.tsx:60` usa `Page` de Nimbus sin barra lateral | No hay jerarquía de navegación clara; todo depende de pestañas anidadas | Media | Introducir layout con menú lateral (o superior) y rutas por sección |
| 7 | Estados vacíos y carga inconsistentes | Cada `Strategy*Form` maneja su propio `Spinner`, `successMessage`, `errorMessage` | Retroalimentación desigual entre secciones | Media | Componente compartido de estado de formulario (carga/éxito/error/vacío) |
| 8 | Acceso al DOM en selector de color | `ColorSwatchPicker.tsx:41` `(document.activeElement as HTMLElement)?.blur?.()` | Acopla al DOM; no reusable si se mueve al widget | Baja | Evitar acceso directo a `document` en componentes compartidos |

**Hechos verificados vs. hipótesis:** todos los hallazgos están corroborados por lectura directa de los archivos citados. No se inventaron funcionalidades, problemas ni limitaciones no comprobables.

---

## C. Arquitectura de información propuesta

### Flujo de acceso (prerrequisito, fuera del panel)

**Pantalla: "Validación de acceso"**
- Objetivo: asegurar que exista un hash válido antes de mostrar el panel.
- Comportamiento: al cargar, se ejecuta `GET /setting/init` (lógica actual en `Slider.tsx:21-37`). Si no hay hash configurado, se muestra una pantalla independiente con input de hash y botón "Guardar" (`POST /admin/init/setting`). Solo tras éxito se desbloquea el panel.
- Si el hash ya existe, se accede directamente al panel. El hash se muestra/edita en "Configuración general", no como gate.

### Panel principal (navegación lateral)

**1. Contenido y recomendaciones**
- Objetivo: definir qué se muestra y dónde (estrategias y slots).
- Sub-secciones: Carruseles (pestañas por estrategia: Home, Producto, Categoría, Búsqueda + slots de ubicación), Banners (idém), Modales (toggle de habilitado, única estrategia global).
- Componentes: `StrategyForm` (base compartido), listas de slots, selects de elemento/ubicación, toggle habilitar.
- Relación: depende del hash válido; usa `globalHash` al guardar.

**2. Personalización visual**
- Objetivo: definir cómo se ven los componentes (apariencia).
- Sub-secciones: Visual global (estilos realmente compartidos: tipografía base, colores de marca base), Carruseles, Banners, Modales.
- Componente compartido: estructura común de controles (color, dimensión, espaciado, cantidad, tipografía) con variantes específicas por componente.
- Relación: guarda mediante `POST /setting/diseno` (payload `ISaveDesignPayloadVrein`).

**3. Configuración general**
- Objetivo: ajustes de acceso y operación del panel.
- Incluye: hash global (editable tras validación), habilitado/deshabilitado de la aplicación, otras opciones generales post-validación.
- Relación: sección de nivel superior, no gate de acceso.

### Jerarquía de navegación recomendada (árbol)

```
Validación de acceso (pantalla independiente, prerrequisito)
├── Pantalla de ingreso de hash (si no existe)
└── → Panel principal

Panel principal (layout con menú lateral)
├── Contenido y recomendaciones
│   ├── Carruseles (pestañas: Home / Producto / Categoría / Búsqueda)
│   ├── Banners (pestañas: Home / Producto / Categoría / Búsqueda)
│   └── Modales (toggle global)
├── Personalización visual
│   ├── Visual global
│   ├── Carruseles
│   ├── Banners
│   └── Modales
└── Configuración general
    ├── Hash global
    └── Habilitación de la aplicación
```

Motivo: separa el requisito de acceso (hash) de las tareas administrativas, distingue contenido de apariencia, y agrupa por tarea del usuario en lugar de mezclar todo en pestañas anidadas de una sola página.

---

## D. Comparación estructura actual vs propuesta

| Aspecto | Estructura actual | Estructura propuesta | Acción |
|---------|-------------------|----------------------|--------|
| Hash / acceso | Pestaña "Configuración General" dentro del panel | Pantalla independiente de validación de acceso (fuera del panel) | Mover a pantalla de acceso; luego pasar a Configuración general como editable |
| Nivel superior | "Configuración General" + "Carruseles y Banners" | Menú lateral: Contenido y recomendaciones / Personalización visual / Configuración general | Reorganizar |
| "Carruseles y Banners" | Incluye carruseles, banners y modales bajo nombre engañoso | Separados como sub-secciones de "Contenido y recomendaciones" | Renombrar y separar |
| Estrategias vs diseño | Mezclados en pestañas de carrusel ("Estrategias" + "Diseño generales") | Contenido en "Contenido y recomendaciones"; diseño en "Personalización visual" | Separar por sección de nivel superior |
| Banners / modales | Solo estrategia; sin diseño visual | Sub-secciones propias en ambas áreas principales | Agregar donde aplique |
| Layout | Página única sin menú lateral | Layout con menú lateral + rutas por sección | Agregar layout compartido |
| Guardado | Por estrategia (botón propio) + global de diseño | Patrones de guardado unificados por sección | Estandarizar |

**No se elimina ninguna funcionalidad de negocio.** El hash, las estrategias, los slots, los diseños y todos los endpoints se conservan.

---

## E. Wireframes conceptuales (esquemas textuales)

### 1. Pantalla inicial de validación del hash

```
┌─────────────────────────────────────────────┐
│  Vrein — Acceso al panel                    │
├─────────────────────────────────────────────┤
│                                             │
│   ¿Configuración inicial?                   │
│   Ingresá el hash que conecta tu tienda     │
│   con Vrein.                                │
│                                             │
│   [ Hash global ____________________ ]      │
│                                             │
│   [ Guardar y continuar ]  (deshabilitado   │
│                             si vacío)       │
│                                             │
│   (mensaje de éxito/error debajo)           │
│                                             │
└─────────────────────────────────────────────┘
```

### 2. Vista principal del panel

```
┌────────────────────┬──────────────────────────────────────────┐
│  Vrein  (logo)     │  Configuración de aplicación Vrein       │
├────────────────────┴──────────────────────────────────────────┤
│  ● Contenido y recomendaciones                                │
│  ○ Personalización visual                                     │
│  ○ Configuración general                                      │
│                                                               │
│  [Contenido según sección activa]                            │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

### 3. Administración de carruseles, banners y modales

```
┌───────────────────────────────────────────────────────────────┐
│  Contenido y recomendaciones > Carruseles                     │
├────────────────────┬──────────────────────────────────────────┤
│  Estrategias       │  Home │ Producto │ Categoría │ Búsqueda  │
│                                                │             │
│  [Seleccionar      │  Configuración - HOME            ]        │
│   carrusel] [Slot]   │  Slots: [BDW-Home-1] [after_h  │
│  [+ Agregar]       │  rder] [+] [-]                   │
│                    │  [x] Habilitar estrategia        │
│                    │  [Guardar Configuración]         │
│                    │  (éxito/error)                   │
└────────────────────┴───────────────────────────────────────────┘
```

### 4. Personalización visual

```
┌───────────────────────────────────────────────────────────────┐
│  Personalización visual > Carruseles                          │
├────────────────────┬──────────────────────────────────────────┤
│  Visual global     │  Colores de sección                      │
│  Carruseles        │  [ ] Usar estos colores                  │
│  Banners           │  [Fondo] [Texto] [Borde] (selectores)    │
│  Modales           │                                          │
│                    │  Espacios entre cards                    │
│                    │  Desktop: [10] [px]  Mobile: [10] [px]   │
│                    │  Cantidad: Desktop [4]  Mobile [2]       │
│                    │  Orden de card: [Sortable: nombre,..]    │
│                    │  Tipografía: Títulos / Nombres           │
│                    │                                          │
│                    │  [Guardar configuración]                 │
└────────────────────┴───────────────────────────────────────────┘
```

### 5. Navegación en mobile

```
┌─────────────────────────────────────────────┐
│  ☰  Configuración Vrein                     │
├─────────────────────────────────────────────┤
│  [Contenido según sección]                  │
│                                             │
└─────────────────────────────────────────────┘
   Menú lateral en drawer (hamburguesa),      
   rutas conservadas, tabs colapsables a      
   lista o select en pantallas pequeñas.
```

---

## F. Recomendaciones técnicas

| Componente | Acción | Archivos involucrados |
|------------|--------|-----------------------|
| Layout / menú | Crear `src/app/Layout/` con menú lateral, drawer mobile y rutas por sección | Nuevo; `src/app/Router/Router.tsx` |
| Pantalla de acceso al hash | Extraer del `Slider.tsx` a página propia (`/acceso` o similar), manteniendo `GET /setting/init` y `POST /admin/init/setting` | `src/pages/Acceso/` (nuevo), `Slider.tsx` (simplificar) |
| Común de estrategia | Extraer base `StrategyForm` de los 3 `Strategy*Form` | `StrategyCarouselForm.tsx`, `StrategyBannerForm.tsx`, `StrategyModalForm.tsx` → `StrategyForm.tsx` |
| Data providers | Unificar `SliderDataProvider`, `BannersDataProvider`, `ModalsDataProvider` en un patrón genérico `StrategyDataProvider<T>` | 3 archivos en `dataprovider/` |
| Controles visuales | Extraer controles comunes (color, dimensión, espaciado, cantidad, tipografía) reutilizables por tipo de componente | `SettingsCarousel.tsx`, `SettingsTags.tsx`, `SettingsTypografy.tsx` |
| Estado de formulario | Componente de feedback unificado (carga/éxito/error/vacío) | Dentro de cada `Strategy*Form` y `DesingGeneral.tsx` |
| ColorPicker sin DOM | Quitar `document.activeElement` de `ColorSwatchPicker.tsx` | `ColorSwatchPicker.tsx` |
| Tipos de diseño | Extender `ISliderDesingVrein` para incluir banners y modales si el backend lo soporta | `slider.types.ts` |

**Regla de abstracción:** no forzar una estructura genérica si carrusel, banner y modal tienen campos distintos. Usar componente base con props de variación, no una sola interfaz que oculte diferencias.

---

## G. Plan de implementación (incremental, sin romper la app)

**Etapa 1 — Layout y enrutamiento (base)**
- Crear `Layout` con menú lateral y rutas por sección en `Router.tsx`.
- Mantener la ruta `/` funcionando con `Slider.tsx` intacto durante la transición.
- Riesgo: bajo. Dependencia: ninguna.

**Etapa 2 — Pantalla de acceso al hash (gateway)**
- Extraer lógica de hash de `Slider.tsx` a página independiente de validación.
- Conservar `GET /setting/init` y `POST /admin/init/setting` sin cambios.
- Riesgo: bajo. Dependencia: Etapa 1.

**Etapa 3 — Separar contenido de diseño**
- Mover estrategias/slots a sección "Contenido y recomendaciones".
- Mover diseño visual a sección "Personalización visual".
- Riesgo: medio. Dependencia: Etapa 1, 2.

**Etapa 4 — Extraer componentes compartidos**
- `StrategyForm` base, `StrategyDataProvider` genérico, controles visuales comunes, feedback unificado.
- Riesgo: medio. Dependencia: Etapa 3.

**Etapa 5 — Mobile y accesibilidad**
- Drawer en mobile, pestañas colapsables, foco, etiquetas de campos, contraste.
- Riesgo: bajo. Dependencia: Etapa 4.

Cada etapa se verifica con `npm run lint` y `npm run build` antes de pasar a la siguiente. No se toca el backend, APIs ni contratos de datos.

---

## H. Criterios de aceptación

1. **Acceso:** al entrar sin hash, se muestra una pantalla independiente para ingresar y guardar el hash antes de ver el panel; con hash existente, se entra directo al panel. (Verificar en `GET /setting/init` y `POST /admin/init/setting` sin cambios.)
2. **Navegación:** el menú lateral tiene exactamente tres secciones de nivel superior: Contenido y recomendaciones, Personalización visual, Configuración general. Sin pestañas redundantes ni nombres ambiguos.
3. **Separación contenido/diseño:** configurar qué se muestra (estrategias/slots) solo es posible en "Contenido y recomendaciones"; configurar cómo se ve (colores, tipografía, espaciados) solo en "Personalización visual".
4. **Consistencia:** carruseles, banners y modales usan el mismo patrón de guardado y estados (carga/éxito/error).
5. **Funcionalidad preservada:** todos los endpoints actuales siguen usándose; ningún dato de negocio se pierde.
6. **Responsive:** en mobile, el menú es accesible (drawer) y las tablas/formularios no se rompen.
7. **Calidad de código:** `npm run lint` pasa con `max-warnings: 0`; `npm run build` exitoso.

**Siguiente paso:** esperar aprobación antes de realizar cualquier cambio en el código.
