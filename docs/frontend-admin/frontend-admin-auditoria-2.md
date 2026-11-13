# Auditoría 2 – Arquitectura y estándares de código frontend

## Alcance y metodología
Se analizó la estructura de carpetas `frontend/src`, se revisaron archivos clave (App.tsx, DarkModeProvider, Router, componentes de página, hooks, utils) y se identificaron patrones de organización, responsabilidad de componentes y consistencia de nombres, sin modificar código.

## Evaluación general de la arquitectura actual
El proyecto sigue una estructura típica de React + Vite con separación en `components`, `hooks`, `pages`, `utils` y `app`. Sin embargo, existen varios cuellos de botella arquitectónicos que afectan mantenibilidad y escalabilidad.

## Problemas detectados

### P0 – DarkModeProvider innecesario
- **Ubicación**: `frontend/src/app/DarkModeProvider/DarkModeProvider.tsx` (líneas 54‑56).
- **Descripción**: Crea un contexto y estado de modo oscuro que nunca se consumen para cambiar temas; el `ThemeProvider` usa siempre `"base"`.
- **Impacto**: Añade complejidad, estado extra y código muerto, reduce claridad del árbol de proveedores.
- **Solución recomendada**: Eliminar `DarkModeProvider`, `DarkModeContext` y sus imports; validar que ningún otro módulo importe el contexto antes de eliminar.
- **Ejemplo recomendado**: Reemplazar el proveedor por un simple `ThemeProvider theme="base"` sin estado adicional.

### P1 – Componentes de página con responsabilidades múltiples
- **Ubicación**: `Slider.tsx` (líneas 1‑147) y `CarouselSection.tsx` (líneas 1‑200).
- **Descripción**: Gestionan estado, lógica de negocio, lógica de formularios y renderizado UI en un solo componente.
- **Impacto**: Dificultan la comprensión, el testing y la reutilización; incrementan la complejidad ciclomática.
- **Solución recomendada**: Refactorizar extrayendo subcomponentes con responsabilidades claras (p. ej. `HashConfigSection`, `CarouselConfigSection`, `FormSection`) y aplicar Single Responsibility Principle.
- **Ejemplo**: Separar la lógica de guardado de hash en `HashConfig.tsx`.

### P2 – Inconsistencia en nomenclatura (typo)
- **Ubicación**: `frontend/src/pages/Slider/components/Extras/DesingGeneral.tsx` (línea 8).
- **Descripción**: El nombre `DesingGeneral` contiene una falta de ortografía que dificulta la lectura y búsquedas.
- **Impacto**: Confusión para desarrolladores, posible error al buscar componentes.
- **Solución recomendada**: Renombrar a `DesignGeneral`, actualizar la exportación y todos los imports.
- **Ejemplo**: Cambiar `export const DesingGeneral: React.FC<DesingGeneralProps> = ...` a `DesignGeneral`.

### P2 – Constantes exportadas de alcance limitado
- **Ubicación**: `frontend/src/pages/Slider/utils/strategysconfig.ts` (líneas 12‑82).
- **Descripción**: Constantes como `idCarouselOptions`, `slotCarouselOptions`, etc., están exportadas pero solo son usadas por `StrategyCarouselForm` y `StrategyBannerForm`.
- **Impacto**: Acoplamiento estrecho y riesgo de código muerto si los componentes que las consumen se eliminan; reduce reutilización.
- **Solución recomendada**: Mover estas constantes al archivo del componente que las utiliza o eliminarlas si no se planea reutilizarlas.
- **Ejemplo**: Trasladar `idCarouselOptions` al interior de `StrategyCarouselForm.tsx`.

### P3 – Falta de capa de servicios dedicada
- **Ubicación**: `frontend/src/app/Axios/Axios.ts` y `frontend/src/hooks/useFetch.ts`.
- **Descripción**: Lógica de comunicación HTTP está mezclada con lógica de estado en los hooks; no existe una capa de servicios que encapsule las APIs.
- **Impacto**: Dificulta pruebas unitarias, mocking y evolución de los endpoints.
- **Solución recomendada**: Crear servicios de API (p. ej. `SliderService`, `BannerService`) que envuelvan las llamadas axios y permitan inyección de dependencias.
- **Ejemplo**: `export const sliderService = { getConfig: async (hash: string) => request<ISliderConfig>({url: '/setting/init', method: 'GET'}) }`.

### P3 – Router demasiado limitado
- **Ubicación**: `frontend/src/app/Router/Router.tsx` (líneas 1‑12).
- **Descripción**: Sólo existe la ruta `/` que carga `Slider`; no hay rutas para otras secciones de la admin.
- **Impacto**: La aplicación es monolítica; añadir nuevas páginas implica modificar el router y puede generar acoplamiento.
- **Solución recomendada**: Organizar rutas por dominio (p. ej. `/settings`, `/carousels`, `/banners`) y usar `lazy` import para código de cada sección.
- **Ejemplo**: `const SettingsRoute = lazy(() => import('./pages/Settings'))` y agregar `<Route path="/settings" element={<Settings />} />`.

## Aspectos que requieren investigación adicional
- Verificar si algún componente fuera del árbol de `Slider` consume el `DarkModeContext`; si es así, eliminar el contexto podría romper funcionalidades.
- Evaluar la viabilidad de crear una capa de servicios sin introducir dependencias adicionales que no existan en el stack actual.
- Confirmar que la reorganización de rutas no afecte la carga de recursos y la experiencia del usuario en producción.

## Conclusión
El frontend cumple con las convenciones básicas de React y @nimbus-ds, pero presenta problemas de arquitectura que generan complejidad innecesaria (DarkModeProvider), componentes demasiado grandes y falta de separación clara entre presentación, lógica y servicios. La aplicación está preparada para escalar, pero se recomienda aplicar las refactorizaciones sugeridas en una fase posterior para mejorar mantenibilidad y legibilidad.