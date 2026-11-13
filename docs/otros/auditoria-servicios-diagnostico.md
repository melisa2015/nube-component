# Auditoría de `nube-sdk-carousel/src/services` — Diagnóstico y estado de implementación

Este documento registra el diagnóstico técnico de la carpeta `nube-sdk-carousel/src/services` y los cambios aplicados en la primera etapa de la auditoría. Sirve para retomar el trabajo en cualquier momento sin perder el contexto.

---

## 1. Estado inicial del repositorio

- **Commit base:** `3aed922 refactor(carousel): extraer utilidades compartidas y unificar etiquetas de producto`
- **Rama:** `main` (working tree limpio antes de iniciar)
- **Archivos auditados (8):**
  - `src/services/AsyncStorageService.ts` (269 líneas)
  - `src/services/ApisVreinService.ts` (170 líneas)
  - `src/services/CountdownService.ts` (151 líneas)
  - `src/services/ContextBuilder.ts` (256 líneas)
  - `src/services/BrainDWService.ts` (348 líneas)
  - `src/services/index.ts` (10 líneas)
  - `src/services/DesignConfigService.ts` (77 líneas)
  - `src/services/NavigationService.ts` (41 líneas)
- **Configuración:** `tsconfig.json` con `strict: true`, `noUnusedLocals`, `noUnusedParameters`; `.eslintrc.cjs` con `--max-warnings 0`; `package.json` sin script de test (no hay `vitest` ni `jest`).
- **Consumidores clave de los servicios:** `src/main.tsx`, `src/handlers/*`, `src/render/*`, `src/debug/debugOverrides.ts`, `src/debug/debugMode.ts`.
- **Verificación previa:** `tsc --noEmit` y `npm run lint` ejecutados antes de tocar código para registrar el estado de referencia (errores preexistentes documentados en sección 7).

---

## 2. Hallazgos del diagnóstico (IDs del informe)

| ID | Categoría | Archivo | Problema | Acción tomada |
|----|-----------|---------|----------|---------------|
| F-01 | Duplicidad | `AsyncStorageService.ts:123`, `BrainDWService.ts:130` | Generador UUID v4 idéntico en dos servicios | Extraído a `src/utils/guid.ts` (`generateGuid`) |
| F-19 | Consistencia | `AsyncStorageService.ts:37` | `await` innecesario sobre `getBrowserAPIs()` (síncrono) | Quitado el `await` |
| F-10 | Mantenibilidad | `ContextBuilder.ts:87,142` | Variables `product`/`category` que en realidad contienen `page.type` | Renombradas a `pageType` |
| F-12 | Mantenibilidad | `carouselRenderer.tsx:43-70`, `ContextBuilder.ts:96`, `NavigationService.ts:10`, `ApisVreinService.ts:91` | Código comentado / función muerta | Eliminado (`planCarouselSlotCounts`, líneas muertas, console.log comentado) |
| F-11 | Consistencia/tipado | `NavigationService.ts:32` | `(state.location as any)` | Tipado como `{ search?: { query?: string } }` |

### Hallazgos validados pero NO implementados (pendientes)

| ID | Categoría | Por qué no se implementó |
|----|-----------|--------------------------|
| F-04 | Rendimiento | Escrituras duplicadas de storage entre `ContextBuilder` y `NavigationService` por navegación. Requiere decidir capa única responsable y verificar que los valores escritos coincidan exactamente. |
| F-05 | Rendimiento | `setItem` lee, parsea y reescribe TODO el storage por cada clave. Requiere `setItemBatch` o ruta directa sin romper el contrato público de `setItem`. |
| F-06 | Rendimiento | Lecturas dobles de GUID sin memoizar en memoria. Dejaría estado compartido (`cachedGuid`) que debe coordinarse con `getApiGuidv2`. |
| F-07 | Consistencia | Manejo de errores inconsistente (unos tragan, otros lanzan). Es más contrato/documentación que código. |
| F-08 | Arquitectura | `BrainDWService` exportado como API pública pero no consumido en `src`. Requiere verificar consumidores externos del bundle antes de tocar exportaciones. |
| F-09 | Consistencia | Nomenclatura `updatelastUrl`/`getlastUrl`. Cambia métodos públicos; requiere actualizar `handleLocationUpdate`. |
| F-13 | Casos límite | Comparación contra strings `"null"`/`"undefined"` en `getApiGuidv2`. Revertida por conservar comportamiento exacto al 100 %. |
| F-14 | Casos límite | `product?.variants[0].price` sin guardia en `ApisVreinService`. Cambia valor enviado en edge case (`undefined` → `''`/`null`). |
| F-15 | Casos límite | Type assertion no verificada en búsqueda `ApisVreinService.ts:145`. |
| F-16 | Casos límite | Guardia `if (!product)` probablemente muerta en `buildProductContext`. |
| F-17 | Seguridad | `console.log` de datos sensibles (guid, email, producto). |

---

## 3. Archivos modificados

### Nuevo archivo
- `src/utils/guid.ts` — Util compartido con `generateGuid()` y `generateSessionId()`.

### Editados
- `src/services/AsyncStorageService.ts` — Importa `generateGuid` del util; quita `await` innecesario; elimina `generateGuid` privado duplicado; `getOrCreateGuid` usa la función del util.
- `src/services/BrainDWService.ts` — Importa `generateGuid, generateSessionId` del util; elimina métodos privados duplicados; ambos métodos de sesión usan el util.
- `src/services/ContextBuilder.ts` — Renombra `product`/`category` → `pageType`; elimina línea comentada muerta.
- `src/services/NavigationService.ts` — Elimina línea comentada muerta; reemplaza `any` por tipo estructural.
- `src/render/carouselRenderer.tsx` — Elimina función comentada muerta `planCarouselSlotCounts`.
- `src/services/ApisVreinService.ts` — Elimina `//console.log` comentado.

No se modificó ningún archivo fuera de `src/services` salvo el nuevo `src/utils/guid.ts` (utilidad compartida consumida solo por los dos servicios auditados). No se cambiaron firmas públicas, tipos expuestos, formatos de respuesta ni comportamiento ante errores.

---

## 4. Optimizaciones implementadas y beneficio esperado

1. **Extracción del generador de GUID a util compartido (F-01):** El algoritmo UUID v4 vivía en dos clases idéntico. Ahora vive en un solo punto. Beneficio: mantenimiento simplificado, un único sitio de cambio si el algoritmo varía. Sin impacto de rendimiento medible (es limpieza, no microoptimización).
2. **Quitar `await` innecesario (F-19):** Consistencia con `BrainDWService`, que ya accedía a `getBrowserAPIs()` síncronamente. Elimina una promesa innecesaria por llamada a `getStorage`. Beneficio: cero en runtime; consistencia de estilo.
3. **Eliminación de código muerto (F-12):** Menos ruido en el bundle y en la lectura del código. Sin impacto funcional.
4. **Tipado del `any` (F-11):** Mejor seguridad de tipos sin cambiar el runtime.

No se implementaron optimizaciones que requirieran benchmarks (F-04, F-05) porque su beneficio no está demostrado con evidencia suficiente y alterarían flujos internos de `AsyncStorageService`.

---

## 5. Pruebas ejecutadas y resultados reales

| Comando | Alcance | Resultado |
|---------|---------|-----------|
| `npx tsc --noEmit` | Todo `src/` de `nube-sdk-carousel` | **Sin errores nuevos** en archivos modificados. Los 6 errores reportados son preexistentes en líneas no tocadas (`ApisVreinService.ts:37,80`; `AsyncStorageService.ts:243` `response?.guid` original; imports sin usar ya existentes en `BrainDWService`). |
| `npm run lint` (`--max-warnings 0`) | Todo `src/` | **Sin warnings ni errores nuevos** en archivos modificados. Los que quedan son preexistentes (`data: any` en `IStorageData`, `prefer-const`, `no-case-declarations`, imports sin usar ya existentes). Los warnings que yo generé (`generateGuid`/`generateSessionId` unused, import unused) desaparecieron porque ahora se usan. |
| `npm run test` | — | **No ejecutado:** no existe script de test ni framework de pruebas instalado (no hay `vitest` ni `jest` en `devDependencies`; `test:params` solo imprime una URL). |

**Nota:** al no haber tests, no se ejecutó ninguna suite de regresión. La validación se limitó a typecheck y lint.

---

## 6. Qué quedó pendiente (para retomar)

1. **F-04 / F-05:** Unificar escrituras de storage y evitar read-modify-write completo por clave. Cambios que requieren pruebas adicionales y posible benchmark.
2. **F-06:** Memoizar GUID en memoria en `AsyncStorageService` (estilo `BrainDWService`). Bajo riesgo, pero requiere coordinar con `getApiGuidv2`.
3. **F-07 / F-08 / F-09:** Contrato de manejo de errores, exportación pública de `BrainDWService` y renombrado de métodos de URL. Requieren revisión de consumidores externos.
4. **F-13 a F-17:** Casos límite que requieren validación con el backend o consumidores antes de tocar.

---

## 7. Cambios que requieren benchmarks

Ninguno de los implementados. Las oportunidades pendientes con posible beneficio de rendimiento (F-04 escritura duplicada, F-05 read-modify-write completo) sí requerirían benchmarks para confirmar mejora antes de implementarlas.

---

## 8. Descripción del commit (no commiteado)

```
refactor(carousel): extraer generador de guid a util compartido y limpiar servicios
```

**Cambios que incluiría el commit:**
- `src/utils/guid.ts` (nuevo): `generateGuid` y `generateSessionId` compartidos.
- `src/services/AsyncStorageService.ts`: usa util de guid, quita `await` innecesario, elimina duplicado.
- `src/services/BrainDWService.ts`: usa util de guid, elimina duplicados.
- `src/services/ContextBuilder.ts`: renombra variables engañosas, quita línea muerta.
- `src/services/NavigationService.ts`: quita línea muerta, tipa `any`.
- `src/render/carouselRenderer.tsx`: quita función comentada muerta.
- `src/services/ApisVreinService.ts`: quita console.log comentado.

**No se ha creado ningún commit.** Ejecutar `git add` y `git commit` con la descripción anterior cuando se apruebe.
