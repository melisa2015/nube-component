# Cambios en `TiendaNube.NubeSDK`

Documento de soporte que registra las modificaciones al SDK de TiendaNube
relacionadas con el componente `Carousel`, el modal popup, el widget de
"últimos vistos" (`LastViewedWidget`) y la persistencia de modales `ShowOnce`.

---

## 1. `src/components/Card.tsx`

- `LinkCard` ahora está **exportado** (`export const LinkCard = styled(Link)`).
  Su `href` se construye como:
  `{url}?productId={id}&shelfId={sectionId}&type=bdw`.
- `ImageContainer` e `ImageCard` siguen internos; solo se exportó `LinkCard`
  porque `LastViewedWidget` lo reutiliza.

## 2. `src/components/LastViewedWidget.tsx`

- Deja de recibir `idNumeros: Array<string>` (ids) y pasa a recibir
  `products: Array<ProductDetails>` con la firma:

  ```ts
  export function LastViewedWidget({
    products,
    isOpen,
    toggle,
  }: LastViewedWidgetProps)
  ```

- Cada ítem del panel muestra la **imagen del producto** (`product.images[0]`),
  ya no el texto del id.
- Cada imagen va envuelta en **`<LinkCard ... />`** (reutilizado de `Card.tsx`),
  apuntando al producto con `productId` y `type=bdw`.
- Renderiza **como máximo los últimos 5 productos**:
  `(products ?? []).slice(-5)`.
- `initLastViewedWidget` se mantiene como helper (usa la llamada posicional
  adaptada a props), aunque el flujo principal renderiza el widget desde
  `renderSlotTypeModal`.
- El render hacia el slot `edge_right_center` ya no es el único camino: hoy el
  dropdown se renderiza desde `renderSlotTypeModal` con un closure local.

## 3. `src/components/Carousel.tsx`

- Prop `variant?: "default" | "modal"` (default: `"default"`).
- `variant="modal"` **sí diferencia el render** (antes la prop existía pero
  `Carousel` no la desestructuraba, así que `renderSlotTypeModal` la pasaba
  en vano y el modal heredaba el marco del carrusel de página):
  - `ContainerModal`: quita el clamp `max-width: 540/720px` de los media
    queries —el `<dialog>` ya define su propio ancho, 92% de la pantalla hasta
    1000px—. Nada más: el gap del `Container` base (32px) se deja porque §14.8
    prohíbe espacings literales y el `theme` del SDK no expone ninguno.
  - `SideScrollModal`: las flechas de navegación, que en la cuelgan fuera
    (`-35px`), se pegan al borde (`right/left: 0`) porque dentro del
    `<dialog>` se salían del modal.
- Cuántas cards entran por fila y su ancho **no** cambian por variante: siguen
  saliendo del diseño de la tienda (`settings.carousel.items`), igual que en
  los slots de página.
- La variante `"slider"` se eliminó de la unión de tipos: nadie la pasaba.
  El dropdown real es `LastViewedWidget` renderizado en `edge_right_center`,
  decidido en el caller.

## 3 bis. `src/services/CountdownService.ts` (nuevo)

- El temporizador de los contadores `SmartCountdown` sale de
  `renderAllSlots.tsx` y se reutiliza en el modal. Lo que queda en
  `utils/countdown.ts` es solo el cálculo puro.
- `startCountdown(ownerKey, config, onTick)` → `{ getText(), stop() }`, y
  `stopCountdown(ownerKey)`.
- **Una instancia por consumidor, registradas bajo claves distintas**:
  `"slots"` (en `renderAllSlots`) y `"modal"` (en `renderSlotTypeModal`).
  Timers, configs y callbacks independientes: el modal puede contar hasta una
  fecha distinta de la de los slots de página sin que ninguno sepa del otro.
  Lo único compartido es el `Map` interno, para que registrar de nuevo con la
  misma clave sustituya al timer anterior en vez de dejar dos vivos.
- `getText()` da el texto vigente sin esperar al tick, para que la primera
  pintura ya salga con el número. Vencido el contador, devuelve `""` y no hay
  timer.
- El modal dejó de hardcodear `currentText="contador"`: ahora recibe el texto
  de su propia instancia. Solo se registra si
  `banner?.SmartCountdown?.Enabled`, que es el mismo flag que usa `Banner`
  para decidir si dibuja el `SmartCountdown`.
- El tick del modal compara `nube.getState().location.url` con la URL del
  render: es el guard que en los slots da `renderEpoch`, para que un tick de
  una invocación vieja no repinte `modal_content` sobre la página nueva.
- `onTick` es **síncrono** (el `setInterval` anterior era `async` sin un solo
  `await`) y un error del consumidor corta el timer en vez de dejarlo
  re-disparando errores cada segundo.
- `handleLocationUpdate.tsx` no se toca: cada render corta y registra su
  propia instancia, que es el patrón que el archivo ya sigue.

## 4. `src/apis/TrackingModalService.ts`

- `interface IModalBlockResponse` ahora es **exportada**.
- `fetchModalBlock` sirve el fixture de `src/mocks/modalBlockMock.ts` cuando
  `isMockEnabled()` es `true` (`?vrein_mock`, default en debug) y pega a
  `GET /modal/block/public` cuando es `false`. El fixture usa
  `"ShowOnce": "True"` en HOME (para probar la persistencia de la sección) y
  `"False"` en las otras tres.

## 4.bis `src/mocks/modalBlockMock.ts`

- Fixture de modal blocks por sección (HOME | PRODUCT | CATEGORY | SEARCH),
  restaurado del `MODAL_BLOCK_MOCKS` que estaba dentro de `fetchModalBlock`
  antes de que el endpoint usara la API real. Los ids son los de la tienda de
  QA (3916860): `Block1` es el `section_id` del carrusel, `Block2` el del
  banner.
- SEARCH declara `Type: "slider"`, no `"dropdown"` como el fixture original:
  el renderer deriva la variante de `block.Type` y solo conoce `"slider"`
  (`LastViewedWidget`) y `"modal"`.
- Sección sin entrada → `[]`, igual que la API cuando no hay bloque.
- `FORCED_SECTIONS` + `isForcedMockSection(sectionId)`: secciones que se
  resuelven **siempre** desde el fixture, ignorando `isMockEnabled()`. Hoy está
  `HOME`, que es la página desde la que se prueba el modal.

### Qué atraviesa el forzado de `HOME`

El fixture de por sí solo no alcanzaba: entre `main.tsx` y el render hay tres
gates que cortan el modal en silencio. Los tres preguntan por
`isForcedMockSection`:

1. `renderSlotTypeModal`: el corte por `modalConfig.enabled`. La API responde
   `enabled: false` cuando la tienda no tiene config de modals guardada, así
   que el modal no se dibujaba nunca aunque el block estuviera. En sección
   forzada el fixture manda.
2. `fetchModalBlock`: `isForcedMockSection(section) || isMockEnabled()`.
3. `resolveCarouselId(block.Block1)`: no se aplica en sección forzada, porque
   el override de QA (default en debug) reemplazaba `Block1` y dejaba
   `mockModalBlockResponse.HOME.Block1` inalcanzable.

Lo que el forzado **no** abre: el gate de debug de `main.tsx`. El plugin
sigue sin registrar listeners sin `?vrein_desarrollo=1`, y sin listeners no llega
nada a `renderSlotTypeModal`.

## 5. `src/render/renderSlotTypeModal.tsx`

- Nuevo parámetro `storageService?: AsyncStorageService`.
- Se deriva `variant` desde `block.Type`:

  ```ts
  const variant: "modal" | "slider" =
    block.Type === "slider" ? "slider" : "modal";
  ```

- **Gate `ShowOnce`**: si `block.ShowOnce === "True"` y
  `storageService.getModalShown(sectionId)` ya es `true`, retorna sin
  renderizar (ni modal ni dropdown).
- **Modal** (`variant === "modal"`): renderiza en `nube.render("modal_content")`
  con `<Carousel variant="modal">` + `<Banner>` si existen.
- **Dropdown** (`variant === "slider"` + carousel): renderiza
  `<LastViewedWidget>` directamente en `nube.render("edge_right_center")`,
  con un closure que mantiene `isOpen` y re-renderiza al hacer toggle

  ```tsx
  let isOpen = false;
  const render = () => {
    nube.render("edge_right_center", () => (
      <LastViewedWidget
        products={carousel.products}
        isOpen={isOpen}
        toggle={() => {
          isOpen = !isOpen;
          render();
        }}
      />
    ));
  };
  render();
  ```

- Después de renderizar (modal con contenido o dropdown) marca la sección como
  mostrada: `storageService?.setModalShown(sectionId)`.
- **Botón de cierre** en el modal (solo en la variante `modal`, no en el
  dropdown): un `Button` con `Icon name="close"` arriba a la derecha, en
  `absolute` sobre el banner.
- **El SDK no tiene API para cerrar el modal.** Verificado contra lo instalado:
  `NubeSDK` es `on/off/send/getState/getBrowserAPIs/render/clearSlot/
  getAppSettings` (`main.ts:175-249`), `SENDABLE_EVENT` (`events.ts`) no
  tiene ningún evento de modal —`quickbuy:close` es *escuchable*, no
  enviable— y `modal_content` es solo un slot (`slots.ts:13,31`), del que la
  plataforma construye el `<dialog>`. Sin DOM (`§3`) no hay
  `dialog.close()`. El cierre es **best effort**:

  ```ts
  const dismissModal = () => {
    isDismissed = true;
    stopCountdown("modal");
    nube.clearSlot("modal_content");
  };
  ```

  Las tres líneas son necesarias, no una de más: sin `isDismissed`, el tick del
  countdown (`renderModal()` cada segundo) repinta el modal un segundo después
  del clic; sin `stopCountdown`, el timer sigue corriendo sobre un slot vacío;
  y `renderModal()` corta con el flag para que una navegación no lo reviva.
  No hay carrera con un tick de una invocación vieja: `startCountdown`
  sustituye el timer de la misma clave, así que el único intervalo vivo es el de
  esta invocación.
- `isDismissed` vive en el closure, como el `isOpen` de la rama dropdown: se
  reinicia en cada invocación, así que al navegar se reevalúa si el modal
  corresponde. `ShowOnce` ya se graba al abrir, por lo que cerrar no cambia el
  storage; si el requisito fuera "cerrar = no mostrar más en la sesión" o
  rearmar el modal, haría falta otra clave (`AsyncStorageService` solo tiene
  `modalShown` por `sectionId`).
- **Pendiente de verificar en una tienda real**: si la plataforma cierra el
  `<dialog>` al vaciar el slot o deja un diálogo vacío; si el click fuera lo
  cierra; y si un repintado del slot lo reabre. `nube-sdk-types` no documenta
  ninguno de los tres y no se pueden probar desde el bundle. La justificación
  completa de por qué no hay más que hacer está en
  `docs/NUBESDK_GUIDELINES.md` §15.
- El botón entra como primer elemento del array que arma `buildChildren()`, no
  como hijo suelto del `Container`: `children` de los componentes del SDK no
  admite la mezcla de un elemento y un array (TS2322). En el árbol queda igual.
- El clickeable es el `Button` y no el `Icon`: `icon` no declara `onClick`
  (`components.ts`), solo `button`. Patrón ya usado en
  `LastViewedWidget.tsx:260,288,299`.

## 6. `src/services/AsyncStorageService.ts`

- Nuevo campo en `IStorageData`: `modalShown?: Record<string, boolean>`
  (clave = `sectionId`, valor = ya mostrado).
- Nuevos métodos persistentes vía `asyncLocalStorage`:

  ```ts
  getModalShown(sectionId: string): Promise<boolean>
  setModalShown(sectionId: string): Promise<void>
  ```

## 7. `src/handlers/handleLocationUpdate.tsx`

- `renderSlotTypeModal` ahora recibe `storageService` como 6to argumento:

  ```ts
  await renderSlotTypeModal(nube, storeId, strategyType, context, guid, storageService);
  ```

- Se eliminó el import muerto de `renderAllSlotsModals`.

## 8. Archivos eliminados (flujo de modales consolidado)

- `src/render/renderAllSlotsModals.tsx`
- `src/render/modalRenderer.tsx`

La función de "últimos vistos" que antes vivía aislada en esos renderers pasó a
coexistir dentro de `renderSlotTypeModal`, dependiendo de los mismos fetchs
(`fetchSliderByStrategy` + `fetchModalBlock`).

---

## Flujo resultante

1. `handleLocationUpdate` llama a `renderSlotTypeModal` con `storageService`.
2. `fetchModalBlock(sectionId)` devuelve el config del modal
   (`Type`, `Block1`, `Block2`, `ShowOnce`, ...).
3. Si `Type === "slider"` → `LastViewedWidget` en `edge_right_center`.
   Si no → `Carousel` (variant `modal`) + `Banner` en `modal_content`.
4. Si `ShowOnce === "True"`, el modal solo se renderiza la primera vez por
   sección (persistencia en `asyncLocalStorage` vía `AsyncStorageService`).