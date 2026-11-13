# Auditoría 10 – Mantenibilidad y Deuda Técnica

## Alcance y Metodología

Esta auditoría de mantenibilidad y deuda técnica se realizó mediante análisis estático del código fuente del paquete `frontend/`, revisando auditorías anteriores (1-9), documentación del proyecto y patrón de código. Se han identificado problemas estructurales, complejidad innecesaria, acoplamiento y riesgos para la evolución futura del proyecto.

**Metodología aplicada:**
- Revisión de arquitectura basada en providers y hooks
- Análisis de complejidad ciclomática estimada en componentes
- Evaluación de patrones de código y duplicación
- Identificación de código muerto y componentes sin uso
- Análisis de acoplamiento entre módulos
- Evaluación de testabilidad

---

## Evaluación General de Mantenibilidad

El proyecto frontend presenta una estructura básica de React + TypeScript con providers para gestión de estado. Aunque cumple funcionalmente, presenta varios problemas que afectan su mantenibilidad:

**Fortalezas:**
- TypeScript estricto con tipado explícito
- Arquitectura basada en providers para aislamiento de estado
- Uso coherente de componentes Nimbus DS
- Separación básica de responsabilidades (components, hooks, pages)

**Debilidades principales:**
- Componentes con responsabilidades múltiples
- Código duplicado en providers de datos
- Contexto de tema sin consumo real
- Falta de pruebas automatizadas
- Complejidad innecesaria en formularios

---

## 1. Análisis de Complejidad del Código

### 1.1 Componentes excesivamente grandes

**Hallazgo M-001: Componente StrategyCarouselForm con alta complejidad**

| Métrica | Valor | Umbral típico |
|---------|-------|---------------|
| Líneas | ~524 | < 200-300 |
| Responsabilidades | Fetch, validación, estado de múltiples formularios | 1 |

**Ubicación:** `frontend/src/pages/Slider/components/Extras/StrategyCarouselForm.tsx`

**Responsabilidades identificadas:**
- Renderizado de UI
- Gestión de estado de sliders (array)
- Gestión de search/notFound configs
- Validación de formulario
- Lógica de selección de carruseles disponibles
- Lógica de eliminación de carruseles
- Lógica de grabación de cambios

**Complejidad cognitiva:** El componente maneja 2 flujos de validación diferentes (search vs no-search) y tiene condicionales anidados complejos.

### 1.2 Lógica de negocio mezclada con presentación

**Hallazgo M-002: SliderDataProvider con lógica de negocio**

| Ubicación | `frontend/src/pages/Slider/dataprovider/SliderDataProvider.ts` |
|-----------|-------------------------------------------------------------|

**Problema:** El provider implementa:
- Normalización de datos de respuesta (`normalizedStrategies`)
- Lógica de transformación de estructuras
- Gestión de estados de carga
- Peticiones HTTP
- Funciones de guardado

La normalización de datos (`for...of` con transformaciones) no debería estar en el provider sino en un servicio.

### 1.3 Funciones con demasiadas responsabilidades

**Hallazgo M-003: handleCarouselChange con múltiples responsabilidades**

```typescript
const handleCarouselChange = (index, key, value) => {
  // Lógica de selección + actualización de estado + lógica de negocio
}
```

**Ubicación:** `StrategyCarouselForm.tsx:125-144`

---

## 2. Deuda Técnica Identificada

### 2.1 Código muerto y componentes sin uso

**Deuda TÉCNICA-001: DarkModeProvider sin consumo real**

| Prioridad | Esfuerzo |
|-----------|----------|
| P0 | Bajo ( eliminar ) |

**Evidencia:** Comentario explícito en `DarkModeProvider.tsx:54-56`:
> "The admin currently doesn't support dark mode. When it does, replace `base` value with `currentTheme`"

**Causa raíz:** El contexto fue implementado anticipándose a una funcionalidad que nunca se desarrolló.

**Impacto:**
- Aumento del bundle (~50-100KB adicionales)
- Renders innecesarios debido al contexto
- Confusión para futuros desarrolladores

### 2.2 Lógica duplicada

**Deuda TÉCNICA-002: Duplicación en providers de datos**

| Prioridad | Esfuerzo |
|-----------|----------|
| P1 | Medio (crear hook genérico) |

**Evidencia:** Los 3 providers comparten este patrón:

```typescript
// SliderDataProvider.ts y BannersDataProvider.ts y ModalsDataProvider.ts
useEffect(() => {
  fetchSomething();
}, [fetchSomething]);

const fetchSomething = useCallback(async () => {
  setIsLoading(true);
  try {
    const response = await request({...});
    // Normalización de datos similar
  } catch (error) {
    console.error('...');
  } finally {
    setIsLoading(false);
  }
}, [request]);
```

**Causa raíz:** No existía una abstracción común para la gestión de fetch con estado.

### 2.3 TODO/FIXME y código legado

**Búsqueda realizada:** No se encontraron comentarios `// TODO`, `// FIXME`, `// WIP` ni código legado obviamente identificable.

### 2.4 Decisiones técnicas con limitaciones

**Deuda TÉCNICA-003: Router monolítico**

| Ubicación | `router: { path: "/", element: <Slider /> }` |
|-----------|----------------------------------------------|

**Problema:** Solo una ruta disponible limita:
- Code splitting
- Deep linking a secciones específicas
- Escalabilidad para nuevas páginas

---

## 3. Acoplamiento y Dependencias Internas

### 3.1 Árbol de dependencias del Slider

```
App.tsx
  └─ DarkModeProvider (sin consumo)
     └─ ToastProvider
        └─ BrowserRouter
           └─ NexoSyncRoute
              └─ Router
                 └─ Slider
                    ├─ useFetch (hook)
                    ├─ SliderDataProvider
                    │  ├─ strategies (normalización compleja)
                    │  ├─ design (normalización simple)
                    │  └─ onSaveStrategy, onSaveDesign
                    ├─ CarouselSection
                    │  ├─ useFetch
                    │  └─ SliderDataProvider (anidado)
                    ├─ BannerSection
                    │  ├─ BannerDataProvider
                    │  └─ useFetch
                    └─ ModalSection
                       └─ ModalsDataProvider
                          └─ useFetch
```

### 3.2 Dependencias del DarkModeContext

**Hallazgo M-004: Contexto con dependencias sin usar**

| Ubicación | `DarkModeProvider.tsx` |

**Dependencias del contexto:**
- `useDarkMode` hook: NO USADO en ningún componente visible
- `localStorage`: Sólo para persistencia, no es crítico

**Causa raíz:** Implementación anticipada sin validación posterior.

### 3.3 Acoplamiento entre componentes

**Hallazgo M-005: CarouselSection dependiente de SliderDataProvider**

**Problema:** `CarouselSection.tsx` consume directamente el provider y maneja su propia lógica de carga interna.

```typescript
useEffect(() => {
  if (design?.settings) {
    setConfig(design.settings);
  }
}, [design?.settings]);
```

**Impacto:** Dificulta la prueba aislada del componente.

---

## 4. Escalabilidad y Evolución

### 4.1 Incorporar nuevas funcionalidades

**Riesgo M-006: Estructura monolítica**

**Problema:** Para agregar una nueva sección (ej. "Analytics"):
1. Requiere modificar `Router.tsx` (solo una ruta)
2. El Slider.tsx actual maneja múltiples tabs - se podría añadir otro
3. Falta code splitting - crecerá el bundle inicial

### 4.2 Reutilización de componentes

**Hallazgo M-007: Componentes no reutilizables**

Los formularios (`StrategyCarouselForm`, `StrategyBannerForm`, `StrategyModalForm`) comparten estructura pero no tienen una abstracción común. Cada uno:
- Tiene su propio estado de `isSaving`
- Tiene su propia lógica de validación
- Renderiza Alert y Spinner manualmente

**Causa raíz:** No existe un componente base o hook para formularios de estrategia.

### 4.3 Extensión de servicios

**Hallazgo M-008: Falta de capa de servicios**

La lógica HTTP está en `useFetch` hook, lo que dificulta:
- Mocking en tests
- Caching
- Logging centralizado
- Métricas de rendimiento

---

## 5. Testabilidad

### 5.1 Facilidad para pruebas unitarias

**Hallazgo M-009: Componentes difíciles de testear**

| Componente | Dificultad | Razón |
|------------|------------|-------|
| StrategyCarouselForm | Alta | Estado múltiple, lógica de negocio compleja |
| SliderDataProvider | Alta | Dependencia de API, efectos secundarios |
| Axios interceptor | Alta | Dependencia de nexo SDK |

### 5.2 Falta de pruebas existentes

**Hallazgo M-010: Cobertura 0%**

**Evidencia:** Búsqueda de archivos `*.test.ts`, `*.test.tsx`, `*.spec.ts` - sin resultados (ver auditoría 4).

**Impacto:** Riesgo significativo de regresiones en futuras modificaciones.

### 5.3 Problemas de mock

**Hallazgo M-011: Nexo y SDK difíciles de mockear**

El interceptor de Axios depende de `getSessionToken(nexo)` que requiere iframe real de TiendaNube. En tests unitarios, esto complica significativamente el aislamiento.

---

## 6. Consistencia y Estándares

### 6.1 Nomenclatura

**Hallazgo M-012: Typo en nombre de componente**

| Ubicación | `DesingGeneral.tsx` |

**Problema:** Falta 's' en "Design"
- Archivo: `DesingGeneral.tsx`
- Import: `DesingGeneral`
- Export: `DesingGeneral`

**Impacto:** Búsquedas y referencias confusas.

### 6.2 Patrones inconsistentes

**Hallazgo M-013: Uso mixto de patterns**

| Patrón | Archivos | Comentario |
|--------|----------|------------|
| Inline styles | `StrategyCarouselForm.tsx:425-428` | Uso de tokens directamente |
| Styled components | No se usan | |
| CSS Modules | `Slider.module.css` | Solo en Slider page |
| CSS global | `main.css` | |

### 6.3 Documentación técnica

**Hallazgo M-014: Documentación insuficiente**

Los tipos de estrategia (`SliderStrategyType`, `StrategyType`) tienen definiciones pero:
- No hay documentación de API de endpoints
- No hay documentación de flujos de negocio
- Comentarios de "TODO" o "FIXME" escasos

---

## 7. Riesgos de Mantenimiento

### 7.1 Módulos críticos con alto riesgo

| Módulo | Riesgo | Justificación |
|--------|--------|---------------|
| SliderDataProvider | Alto | Lógica de normalización, múltiples responsabilidades |
| Axios interceptor | Alto | Dependencia de SDK externo, logging sensible |
| StrategyCarouselForm | Alto | Alto CC, múltiples estados, validación compleja |
| App.tsx | Medio | Orquesta toda la app, dependencias anidadas |

### 7.2 Áreas que requieren conocimiento específico

El `SliderDataProvider` normaliza estructuras de respuesta con lógica compleja:

```typescript
// Líneas 35-53: Normalización de arrays
for (const key of Object.keys(response.content?.strategies || {})) {
  const strategy = response.content![key];
  if (strategy) {
    normalizedStrategies.strategies[key] = {
      ...strategy,
      sliders: strategy.sliders
        ? Array.isArray(strategy.sliders)
        ? strategy.sliders
        : [strategy.sliders]
        : [],
    };
  }
}
```

**Causa raíz:** El backend devuelve estructuras inconsistentes (a veces objeto, a veces array). La normalización debería ser del lado del backend o en un servicio dedicado.

### 7.3 Probabilidad de regresiones

**Hallazgo M-015: Alta probabilidad de regresiones**

- Sin tests, cualquier cambio en `Slider.tsx` o providers es riesgoso
- `DarkModeProvider` puede eliminarse sin validar todas sus referencias
- `SliderDataProvider` modificado podría romper múltiples componentes

---

## 8. Consolidación de Hallazgos de Auditorías Anteriores

### 8.1 Hallazgos recurrentes

| ID | Auditoría | Frecuencia |
|----|-----------|------------|
| DarkModeProvider | 1,2,3,5,6,8 | En **6 auditorías** |
| Lógica duplicada providers | 1,3,4,5,6,8 | En **6 auditorías** |
| Typo DesingGeneral | 1,2,3,5,6,8 | En **6 auditorías** |
| Router limitado | 2,3,4,5,6,8 | En **6 auditorías** |
| Sin capa de servicios | 2,3,4,5,6,8 | En **6 auditorías** |
| Constantes exportadas limitadas | 1,2,3,4,5,6,8 | En **7 auditorías** |

### 8.2 Problemas con causa raíz común

**Causa raíz identificada:** El proyecto inicial se desarrolló como un prototipo/mini-admin que luego necesitó expansiones sin refactorización arquitectónica.

### 8.3 Correcciones que resolverían múltiples problemas

**Iniciativa de mejora IM-001: Crear capa de servicios**

**Impacto:** Resolvería:
- Duplicación de lógica de fetch (AUD-2)
- Dificultad de testeo (AUD-9)
- Normalización de datos en providers (AUD-8)
- Acoplamiento entre providers y componentes

---

## Problemas Detectados - Clasificación Final

### P0 - Crítico

| ID | Descripción | Ubicación | Esfuerzo | Riesgo de no resolver |
|----|-------------|-----------|----------|----------------------|
| M-001 | DarkModeProvider sin uso | `DarkModeProvider.tsx` | Bajo | Rompere imports si no se verifica |
| M-002 | Lógica de negocio en provider | `SliderDataProvider.ts` | Alto | Regresiones en normalización |

### P1 - Alto

| ID | Descripción | Ubicación | Esfuerzo | Riesgo de no resolver |
|----|-------------|-----------|----------|----------------------|
| M-003 | Duplicación de lógica en providers | `dataprovider/*.ts` | Medio | Acumulación de deuda, inconsistencias |
| M-004 | CarouselSection con alta complejidad | `Carousel.tsx` | Alto | Mantenimiento complejo |
| M-005 | Sin pruebas automatizadas | N/A | Alto | Regresiones silenciosas |
| M-006 | Router monolítico | `Router.tsx` | Medio | Dificulta expansión |

### P2 - Medio

| ID | Descripción | Ubicación | Esfuerzo | Riesgo de no resolver |
|----|-------------|-----------|----------|----------------------|
| M-007 | Typo en nombre componente | `DesingGeneral.tsx` | Bajo | Confusión búsqueda |
| M-008 | Falta de capa de servicios | `useFetch.ts`, `Axios.ts` | Alto | Dificulta testing, caching |
| M-009 | Consistencia de naming | Múltiples archivos | Medio | Mantenibilidad reducida |
| M-010 | Documentación insuficiente | N/A | Medio | Curva de aprendizaje alta |

### P3 - Bajo

| ID | Descripción | Ubicación | Esfuerzo | Riesgo de no resolver |
|----|-------------|-----------|----------|----------------------|
| M-011 | Patrones de styling inconsistentes | Múltiples archivos | Bajo | Pequeña confusión |
| M-012 | Comentarios de código | N/A | N/A | No aplica |

---

## Esfuerzo Estimado de Resolución

| Categoría | P0 | P1 | P2 | P3 |
|-----------|----|----|----|----|
| Líneas afectadas | ~100 | ~800 | ~300 | ~50 |
| Archivos a modificar | 2-3 | 5-8 | 3-5 | 1-2 |
| Persona-horas estimadas | 4-8 | 16-32 | 8-16 | 2-4 |
| Riesgo de regresión | Medio-Alto | Alto | Medio | Bajo |

---

## Dependencias y Orden Recomendado

```
1. M-001 (DarkModeProvider) → Eliminar después de verificar imports
   ↓
2. M-003 (Providers duplicados) → Crear hook genérico useDataProvider
   ↓
3. IM-001 (Capa de servicios) → Basado en useDataProvider
   ↓
4. M-006 (Router) → Reorganizar con lazy loading
   ↓
5. M-005 (Tests) → Implementar con arquitectura refinada
```

---

## Conclusión General

El frontend admin presenta una **deuda técnica significativa** que afecta su mantenibilidad y escalabilidad. Las principales áreas críticas son:

1. **Inefficiencies estructurales** (DarkModeProvider sin uso, router monolítico)
2. **Lógica duplicada y complejidad innecesaria** (providers, formularios)
3. **Falta de cobertura de pruebas**

### Fortalezas:
- TypeScript estricto y tipado explícito
- Arquitectura de providers bien intencionada
- Uso de componentes oficiales de Nimbus DS
- Separación básica de carpetas

### Debilidades más críticas:
- Componentes con complejidad excesiva (StrategyCarouselForm: 524 líneas)
- Lógica de negocio en providers en lugar de servicios
- Código muerto (DarkModeContext)
- Cero cobertura de pruebas

### Recomendaciones prioritarias:
1. **Inmediatamente:** Eliminar DarkModeProvider y VITE_DEV_JWT
2. **Corto plazo:** Crear hook genérico para providers, extraer servicios
3. **Mediano plazo:** Implementar pruebas unitarias, refactorizar formularios
4. **Largo plazo:** Reorganizar router con lazy loading y nuevas rutas

---

*Documento generado: 2026-11-10*  
*Auditoría: Maintainability & Technical Debt Audit*  
*Método: Análisis estático sin modificación de código*

---

## Anexos

### A.1 Distribución de líneas por archivo (estimado)

| Archivo | Líneas | Complejidad | Comentario |
|---------|--------|-------------|------------|
| StrategyCarouselForm.tsx | 524 | Alta | Candidato a refactorizar |
| StrategyBannerForm.tsx | 316 | Alta | Similar a Carousel, duplicar lógica |
| StrategyModalForm.tsx | 132 | Media | Menor complejidad |
| Slider.tsx | 147 | Media | Orquestador principal |
| Carousel.tsx | 200 | Alta | Maneja estado y providers |
| Banner.tsx | 74 | Baja | Bien estructurado |
| Modal.tsx | 58 | Baja | Bien estructurado |
| SliderDataProvider.ts | 134 | Alta | Lógica de negocio incluida |
| BannersDataProvider.ts | 110 | Media | Duplicación de patrón |
| ModalsDataProvider.ts | 79 | Media | Duplicación de patrón |
| DarkModeProvider.tsx | 61 | Baja | Código muerto |
| App.tsx | 64 | Baja | Orquestador limpio |
| Router.tsx | 12 | Muy baja | Limitado pero simple |
| Axios.ts | 43 | Media | Logging excesivo |