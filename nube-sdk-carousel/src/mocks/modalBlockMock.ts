import type { IModalBlockResponse } from "../apis/TrackingModalService";

/**
 * Fixture de modal blocks para desarrollo/QA.
 *
 * Restaurado desde el mock que vivía dentro de `fetchModalBlock`
 * (`MODAL_BLOCK_MOCKS`), antes de que el endpoint pasara a pegarle a la API
 * real. Los datos de abajo se conservan sin cambios: son los section_id de la
 * tienda de QA (3916860). Lo único que cambió es el *cuándo* se usan: antes
 * era incondicional y ahora lo toma `isMockEnabled()`, resuelto desde
 * `?vrein_mock` en `debug/debugOverrides.ts`.
 *
 *   ?vrein_desarrollo=1                    -> fixture (default, comportamiento previo)
 *   ?vrein_desarrollo=1&vrein_mock=0       -> API real
 *   debug inactivo                  -> API real (el plugin no corre)
 *
 * Block1 apunta al section_id del slider y Block2 al banner. El banner se
 * resuelve aparte, desde `mocks/bannerMock.ts`, sin importar Block2; el
 * carrusel sí depende de que el backend tenga ese section_id. Si un carrusel
 * no aparece, cambiar Block1 por "BDW-Home-Carrusel-4" (el conocido).
 *
 * La clave es el sectionId en mayúsculas, que es el strategyType que arma
 * `renderSlotTypeModal`: HOME | PRODUCT | CATEGORY | SEARCH.
 */

/**
 * Secciones que se resuelven SIEMPRE desde este fixture, ignorando
 * `isMockEnabled()`.
 *
 * Es una lista y no un literal en el caller porque el forzado tiene que
 * atravesar tres gates que están en archivos distintos: la config global
 * (`enabled` de `/modal/configuraciones/public`), el fetch del bloque
 * (`fetchModalBlock`) y el override de carrusel de QA
 * (`resolveCarouselId`). Los tres preguntan por acá, así que agregar una
 * sección es agregar una entrada y nada más.
 */
const FORCED_SECTIONS: readonly string[] = [];

export function isForcedMockSection(sectionId: string): boolean {
  return FORCED_SECTIONS.includes((sectionId ?? "").toUpperCase());
}

export const mockModalBlockResponse: Record<string, IModalBlockResponse> = {
  PRODUCT: {
    Type: "modal",
    Section: "PRODUCT",
    Title: "",
    Block1: "BDW-PDP-Carrusel-2",
    Block2: "BDW-HOME-IMAGES-1",
    ShowOnce: "False",
    Expiration: "False",
    AvailableFrom: "",
    AvailableTo: ""
  },
  CATEGORY: {
    Type: "modal",
    Section: "PLP",
    Title: "",
    Block1: "BDW-PLP-Carrusel-1",
    Block2: "BDW-HOMEE-IMAGES-1",
    ShowOnce: "False",
    Expiration: "False",
    AvailableFrom: "",
    AvailableTo: ""
  },
  // El fixture original decía "dropdown"; el renderer actual deriva la variante
  // de `block.Type` y solo conoce "slider" (LastViewedWidget en
  // edge_right_center) y "modal". Sin esto, SEARCH renderizaría como modal.
  SEARCH: {
    Type: "slider",
    Section: "SEARCH",
    Title: "",
    Block1: "BDW-Search-Carrusel-1",
    Block2: "BDW-SEARCH-IMAGES-1",
    ShowOnce: "False",
    Expiration: "False",
    AvailableFrom: "",
    AvailableTo: ""
  }
};
