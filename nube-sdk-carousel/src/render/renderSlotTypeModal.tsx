import type {
    NubeSDK,
    NubeComponent,
} from "@tiendanube/nube-sdk-types";
import { styled, theme } from "@tiendanube/nube-sdk-ui";
import { StrategyType } from "../types";
import { IStrategyContext } from "../services/ContextBuilder";
import { fetchModalBlock } from "../apis/TrackingModalService";
import { fetchSliderByStrategy } from "../apis/TrackingService";
import { TrackingBanner } from "../types";
import { fetchBannerByStrategy } from "../apis/TrackingBannerService";
import {
    fetchPublicModalSettings,
    fetchPublicSliderSettings
} from "../apis/SettingsStoreService";
// Mock deshabilitado: ?vrein_mock ya no carga el banner mockeado.
// import { mockBannerResponse } from "../mocks/bannerMock";
import {
    // isMockEnabled,
    resolveStoreId
} from "../debug/debugOverrides";
import { isForcedMockSection } from "../mocks/modalBlockMock";
import { getDesignConfig } from "../services/DesignConfigService";
import { Box, Button, Icon } from "@tiendanube/nube-sdk-jsx";
import { Carousel } from "../components/Carousel";
import { LastViewedWidget } from "../components/LastViewedWidget";
import { Banner } from "../components/Banner";
import AsyncStorageService from "../services/AsyncStorageService";
import {
    startCountdown,
    stopCountdown
} from "../services/CountdownService";

//console.log("THEME NATIVO GENERICO: ", theme);

/**
 * Estrategia tal como la resuelve el modal contra el backend.
 *
 * El `StrategyType` global sigue usando `"category"` para el resto de la app,
 * pero el `sectionId` del modal (`/modal/block/public`, storage de ShowOnce)
 * espera `"plp"`. Esta es la única frontera donde se traduce.
 */
type ModalStrategy = "home" | "product" | "plp" | "search" | "no-search";

const Container = styled(Box)`
  background-color: ${theme.color.main.background};

  // Ancla del botón de cierre, que va en absolute, y del contenido del modal.
  position: relative;
`;

/**
 * Botón de cierre del modal, arriba a la derecha sobre el banner.
 *
 * Va en `absolute` y no flotado en el flujo: el Container del modal es una
 * columna y el botón tiene que superponerse al banner, no sumar una fila arriba
 * de él. `Container` es `position: relative` para que el ancla sea la caja del
 * modal y no el `<dialog>` de la plataforma.
 *
 * Los offsets, el z-index y el `padding: 0` son layout estructural (§14.8); el
 * fondo y el color del glifo salen de `theme`. El radio es geométrico (50%,
 * un círculo), no un radio de tema.
 *
 * El clickeable es el `Button` y no el `Icon`: `icon` no declara `onClick`
 * (`components.ts`), solo `button`.
 */
const CloseButton = styled(Button)`
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  background-color: ${theme.color.main.background};
  color: ${theme.color.text.high};
`;

function parseSlotDate(value: string): number | null {
  const [datePart, timePart = "00:00:00"] = value.split(" ");
  const [month, day, year] = datePart.split("/").map(Number);
  const [hour, minute, second] = timePart.split(":").map(Number);
  if (
    [month, day, year].some((n) => Number.isNaN(n)) ||
    [hour, minute, second].some((n) => Number.isNaN(n))
  ) {
    return null;
  }
  return new Date(year, month - 1, day, hour, minute, second).getTime();
}

function normalizeSectionId(sectionId: string): string {
    return sectionId.replace(/-PU(\d+)$/, "-$1");
}

export async function renderSlotTypeModal(
    nube: NubeSDK,
    storeId: string,
    strategyType: StrategyType,
    context: IStrategyContext,
    guid: string,
    storageService?: AsyncStorageService
) {
    // El backend del modal nombra la categoría como "plp"; el resto de la app
    // mantiene "category". La traducción vive solo acá, para el sectionId del
    // modal, y no toca el `strategyType` que usan slider/banner.
    const modalStrategy: ModalStrategy =
        strategyType === "category" ? "plp" : strategyType;
    const sectionId = modalStrategy.toUpperCase();
    const forcedMock = isForcedMockSection(sectionId);

    // El worker persiste entre navegaciones: el contador del modal de la página
    // anterior no debe seguir corriendo. Va antes de los cortes de abajo a
    // propósito, porque esta función vuelve temprano cuando la sección no
    // renderiza nada (modals deshabilitados, sin block, ShowOnce ya cumplido).
    stopCountdown("modal");

    // Tienda real -> tienda de QA cuando el override está activo
    // (?vrein_override=1, default con debug), igual que hace
    // carouselRenderer antes de sus loops. Sin esto el section_id del fixture
    // --que es de la tienda de QA-- se pedía contra la tienda real, el backend
    // no lo encontraba y el modal se dibujaba solo con el banner.
    //
    // Solo para los fetches que llevan un section_id: la config global de
    // modals y el diseño siguen yendo contra la tienda real, que es lo que ya
    // hace getSlotsEnabled en renderAllSlots (y el diseño comparte caché con
    // el modal, que renderiza primero).
    const effectiveStoreId = resolveStoreId(storeId);

    const modalConfig = await fetchPublicModalSettings(storeId);
    console.log("MODALS: ", modalConfig);

    // Config global: modals habilitados o no para toda la tienda.
    //
    // Una sección forzada a mock ignora este corte: la API responde
    // enabled=false cuando la tienda no tiene config de modals guardada, y con
    // ese default el modal no se dibujaría nunca aunque el fixture tenga el
    // block. Para una sección forzada el fixture manda.
    if (!modalConfig?.enabled && !forcedMock) {
        console.log(
            `[BrainDW] Modals deshabilitados globalmente; no se renderiza.`
        );
        return;
    }
    console.log("SECTION ID MODAL: ", sectionId)
    const modalBlock = await fetchModalBlock(sectionId, effectiveStoreId);

    console.log("[BrainDW] ModalBlock serialized:", modalBlock);

    if (modalBlock.length === 0) {
        console.warn("[BrainDW] Sin modal block configurado; no se renderiza modal.");
        return;
    }

    const block = modalBlock[0];
    // `Type` llega como "SLIDER"/"MODAL" (o variantes en minúscula) desde la
    // API; normalizamos para no depender de mayúsculas/minúsculas ni espacios.
    const blockType = (block.Type || "").trim().toLowerCase();
    let variant: "modal" | "slider";
    if (blockType === "slider") {
        variant = "slider";
    } else if (blockType === "modal") {
        variant = "modal";
    } else {
        // Fallback explícito: valores desconocidos o vacíos se comportan como
        // modal, que es el formato base del bloque.
        console.warn(
            `[BrainDW] Type de block desconocido ("${block.Type ?? ""}"); usando fallback "modal".`
        );
        variant = "modal";
    }
    console.log("[BrainDW] Modal block type:", { raw: block.Type, blockType, variant });

    const normalizedBlock1 = normalizeSectionId(block.Block1 ?? "");
    const normalizedBlock2 = normalizeSectionId(block.Block2 ?? "");
    const hasModalSection = Boolean(normalizedBlock1 || normalizedBlock2);
    // TODO: quitar override temporal BDW-Home-Carrusel-5
    const modalCarouselSectionId = hasModalSection
        ? "BDW-Home-Carrusel-5"
        : undefined;
    console.log("[BrainDW] Modal section ids:", {
        block1: normalizedBlock1,
        block2: normalizedBlock2,
        carouselSectionId: modalCarouselSectionId
    });

    if (block.Expiration === "True") {
        const now = Date.now();
        const from = parseSlotDate(block.AvailableFrom);
        const to = parseSlotDate(block.AvailableTo);
        const inWindow = from !== null && to !== null && now >= from && now <= to;
        if (!inWindow) {
            console.log(
                `[BrainDW] Modal fuera de ventana de expiración (${block.AvailableFrom} → ${block.AvailableTo}); no se renderiza.`
            );
            return;
        }
    }

    if (
        block.ShowOnce === "True" &&
        storageService &&
        (await storageService.getModalShown(sectionId))
    ) {
        console.log("[BrainDW] Modal ya mostrado (ShowOnce); no se renderiza.");
        return;
    }

    const sliderConfigKey = strategyType === "no-search" ? "noSearch" : strategyType;
    let slidersEnabled = false;
    if (hasModalSection) {
        try {
            const sliderSettings = await fetchPublicSliderSettings(storeId);
            slidersEnabled = Boolean(
                sliderSettings[sliderConfigKey]?.some((item) => item.enabled === true)
            );
        } catch (error) {
            console.error("[BrainDW] Error fetching slider settings:", error);
        }
    }
    if (hasModalSection && !slidersEnabled) {
        console.log(
            `[BrainDW] Sliders deshabilitados en admin para ${strategyType}; no se pide carrusel del modal.`
        );
    }

    const [sliderResponse, bannerResponse] = await Promise.all([
        slidersEnabled && modalCarouselSectionId
            ? fetchSliderByStrategy(
                effectiveStoreId,
                strategyType,
                context,
                modalCarouselSectionId,
                guid
            )
            : Promise.resolve({ carousels: [] }),
        // Mock deshabilitado: ?vrein_mock ya no carga el banner mockeado; se
        // usa siempre el banner real de la API.
        normalizedBlock2
            ? fetchBannerByStrategy(
                effectiveStoreId,
                strategyType,
                normalizedBlock2,
                guid
            ).catch((error) => {
                console.error("[BrainDW] Error fetching banners:", error);
                return [] as TrackingBanner[];
            })
            : Promise.resolve([] as TrackingBanner[]),
    ]);
    const carousel = sliderResponse.carousels[0];
    const banner = bannerResponse[0];
    const hasCarousel =
        slidersEnabled && !!carousel && (carousel.products?.length ?? 0) > 0;
    // Ancho único del modal, responsive por estado (worker-safe). El <dialog>
    // es width: fit-content, así que necesita una medida definida para no
    // colapsar cuando el contenido (banner absoluto) no aporta ancho.
    const modalWidth = Math.min(
        Math.round(nube.getState().device.screen.innerWidth * 0.92),
        1000
    );
    console.log("RESPUESTA: ", {
        "title": carousel?.title,
        "products": carousel?.products,
        "sectionId": carousel?.sectionid
    });
    console.log("Banner: ", bannerResponse);

    // Config de diseño centralizada (DesignConfigService, cacheada por store).
    // Solo hace falta si el modal renderiza un carousel; el dropdown usa
    // LastViewedWidget y no consume diseño.
    const designSettings = hasCarousel
        ? await getDesignConfig(storeId)
        : null;
    console.log("diseño para modals: ", designSettings);

    if (variant === "slider" && carousel && hasCarousel) {
        let isOpen = false;
        let page = 0;
        const render = () => {
            nube.render("edge_right_center", () => (
                <LastViewedWidget
                    title={carousel.title}
                    products={carousel.products}
                    isOpen={isOpen}
                    toggle={() => {
                        isOpen = !isOpen;
                        page = 0;
                        render();
                    }}
                    page={page}
                    onPageChange={(nextPage) => {
                        page = nextPage;
                        render();
                    }}
                    nube={nube}
                />
            ));
        };
        render();
        await storageService?.setModalShown(sectionId);
        return;
    }

    if (variant === "slider") {
        console.log("[BrainDW] Dropdown variant sin carousel; no se renderiza.");
        return;
    }

    if (!hasCarousel && !banner) {
        console.log(
            "[BrainDW] Modal sin contenido (sin carrusel ni banner); no se renderiza."
        );
        return;
    }

    // Texto del contador para el banner del modal. Lo escribe el tick de la
    // instancia "modal" de CountdownService; se seedea con el handle más
    // abajo para que la primera pintura ya salga con el número.
    let countdownText = "";

    // Estado del cierre, en el closure como el `isOpen` de la rama slider: se
    // reinicia en cada invocación, así que una navegación vuelve a evaluar si
    // el modal corresponde abrirlo.
    let isDismissed = false;

    // El SDK no expone ninguna API para cerrar el <dialog>: el worker no tiene
    // DOM (§3) y "modal_content" es solo un slot (`slots.ts`), del que la
    // plataforma construye el diálogo. `clearSlot` es el único lever que hay.
    //
    // Vaciar el slot no alcanza solo: el tick llama a `renderModal()` cada
    // segundo y, sin el flag, el modal volvería a pintarse un segundo después
    // del clic.
    //
    // No hay carrera con un tick de una invocación vieja: `startCountdown`
    // sustituye el timer anterior de la misma clave, así que el único intervalo
    // vivo es el de esta invocación, y esto lo detiene.
    const dismissModal = () => {
        isDismissed = true;
        stopCountdown("modal");
        nube.clearSlot("modal_content");
        console.log("[BrainDW] Modal cerrado por el usuario.");
    };

    // Cierre del modal, no del banner: por eso va en el Container y no dentro
    // del `Banner`, que además se dibuja debajo con su propio overlay.
    //
    // Entra como primer elemento del array de hijos y no como hijo suelto del
    // Container porque `children` de los componentes del SDK no admite la
    // mezcla de un elemento y un array (TS2322). En el árbol queda igual.
    const closeButton = (
        <CloseButton
            variant="transparent"
            ariaLabel="Cerrar"
            onClick={dismissModal}
        >
            <Icon name="close" size="14px" />
        </CloseButton>
    );

    const buildChildren = (): NubeComponent[] => {
        const children: NubeComponent[] = [closeButton];

        if (hasCarousel && designSettings) {
            children.push(
                <Carousel
                    products={carousel.products}
                    title={carousel.title}
                    sectionId={carousel.sectionid}
                    settings={designSettings}
                    nube={nube}
                    variant="modal"
                />
            );
        }

        if (banner) {
            children.push(
                <Banner
                    sectionId={banner.Section || normalizedBlock2 || ""}
                    title={banner.Title}
                    images={banner.Images}
                    smartCountdown={banner.SmartCountdown}
                    nube={nube}
                    currentText={countdownText}
                />
            );
        }

        return children;
    };

    const buildModalContent = (children: NubeComponent[]) => {
        if (!hasCarousel && banner) {
            return (
                <Container
                    id="modalVrein"
                    direction="col"
                    gap="16px"
                    width={`${modalWidth}px`}
                    borderRadius={16}
                    padding={10}
                >
                    {children}
                </Container>
            );
        }

        return (
            <Container
                direction="col"
                gap="10px"
                width={`${modalWidth}px`}
                borderRadius={16}
                padding={10}
            >
                {children}
            </Container>
        );
    };

    const renderModal = () => {
        // Tras el clic de cierre el slot quedó vacío; sin este corte, el
        // countdown o una navegación lo repintarían.
        if (isDismissed) {
            return;
        }

        nube.render("modal_content", () =>
            buildModalContent(buildChildren())
        );
    };

    // Instancia propia de countdown, independiente de la de los slots de
    // `renderAllSlots`: cada una cuenta hasta la fecha de su propio banner, y
    // ninguna necesita saber de la otra. Solo se registra si el banner del
    // modal tiene contador habilitado — `Banner` ya usa ese mismo flag para
    // decidir si dibuja el `SmartCountdown`, así que registrarlo sin él sería
    // un timer por segundo pintando nada.
    //
    // El guard de URL cubre lo que `renderEpoch` cubre en los slots: si la
    // navegación avanzó mientras estos awaits corrían, el tick de esta
    // invocación vieja no debe repintar `modal_content` sobre la página nueva
    // (`handleLocationUpdate` ya limpió todos los slots).
    const modalUrl = nube.getState().location.url;

    const countdown = banner?.SmartCountdown?.Enabled
        ? startCountdown("modal", banner.SmartCountdown, (text) => {
            if (nube.getState().location.url !== modalUrl) {
                return;
            }

            countdownText = text;
            renderModal();
        })
        : null;

    countdownText = countdown?.getText() ?? "";

    renderModal();

    await storageService?.setModalShown(sectionId);
}