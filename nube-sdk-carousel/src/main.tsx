import type { NubeSDK, NubeSDKState } from '@tiendanube/nube-sdk-types';
import AsyncStorageService from './services/AsyncStorageService';
import ContextBuilder from './services/ContextBuilder';
import { renderError } from './render/errorRenderer';
import { handleCartAdd } from './handlers/handleCartAdd';
import { handleCartUpdate } from './handlers/handleCartUpdate';
import { handleCartRemove } from './handlers/handleCartRemove';
import { handleCartView } from './handlers/handleCartView';
import { handleLocationUpdate } from './handlers/handleLocationUpdate';
import { handleVariantSelect } from './handlers/handleVariantSelect';
import { resolveDebugOverrides } from './debug/debugOverrides';
import { fetchProductByIdv2 } from './apis/NubeService';

/**
 * Vrein Carousel App para TiendaNube usando NubeSDK Oficial
 *
 * IMPORTANTE: Esta app corre en un Web Worker, NO tiene acceso a:
 * - document/window
 * - localStorage/sessionStorage
 * - React hooks (useState, useEffect)
 *
 * Solo tiene acceso a:
 * - fetch API
 * - Componentes funcionales de @tiendanube/nube-sdk-ui
 * - nube.getState(), nube.render(), nube.on()
 * - asyncLocalStorage del SDK
 */

const DEBUG_INACTIVE_LOG = '[Vrein] Modo debug inactivo: no se ejecuta nada del plugin.';
const DEBUG_INACTIVE_NAV_LOG = '[Vrein] Modo debug inactivo en navegación: no se renderiza contenido visual del plugin.';

/**
 * Evalúa el modo debug para un estado dado. Si está inactivo, loguea y
 * devuelve false; si está activo, renderiza el bloque de ubicación actual.
 */
async function renderLocationIfDebug(
  nube: NubeSDK,
  state: NubeSDKState,
  storeId: string,
  contextBuilder: ContextBuilder,
  storageService: AsyncStorageService,
  guid: string,
  inactiveLog: string
): Promise<boolean> {
  if (!(await resolveDebugOverrides(state, storageService)).debug) {
    console.log(inactiveLog);
    return false;
  }

  await handleLocationUpdate(nube, state, storeId, contextBuilder, storageService, guid);
  return true;
}

/**
 * Main App function - MUST be named export
 */
export async function App(nube: NubeSDK) {
  try {
    if (!nube) {
      throw new Error('Parámetro nube requerido: el SDK no quedó disponible al iniciar la app.');
    }
    if (!nube.getState || typeof nube.getState !== 'function') {
      throw new Error('Parámetro nube inválido: el SDK no expone getState().');
    }

    const storageService = new AsyncStorageService(nube);
    const contextBuilder = new ContextBuilder(storageService);

    const initialState: Readonly<NubeSDKState> = nube.getState();
    //const storeId = initialState.store.id.toString();
    const storeId = 8400239;

    // El plugin (carruseles, banners, skeletons) solo opera para usuarios con
    // el modo debug activo (?vrein_debug=1). En producción no se registra
    // ningún listener, ni se llama a la API de guid, ni se loguea nada.
    //
    // Además resuelve los overrides de QA (?vrein_mock, ?vrein_override), que
    // quedan en null/false mientras el debug esté inactivo.
    if (!(await resolveDebugOverrides(initialState, storageService)).debug) {
      console.log(DEBUG_INACTIVE_LOG);
      return;
    }

    console.log('[NubeSDK] INITIAL STATE:', {
      storeId,
      pageType: initialState.location.page.type,
      url: initialState.location.url,
    });

    const product = await fetchProductByIdv2(386714805, storeId);
    console.log('[NubeSDK] fetchProductByIdv2 result:', product);
    const guid = await storageService.getApiGuidv2(storeId);

    await handleLocationUpdate(nube, initialState, storeId, contextBuilder, storageService, guid);

    // El SDK reutiliza el mismo Worker entre navegaciones (SPA-like), así que
    // sin este listener el debug mode y los carruseles solo se evalúan una
    // vez en el load inicial y desaparecen al navegar (home -> PDP, etc).
    nube.on('location:updated', async (state) => {
      await renderLocationIfDebug(nube, state, storeId, contextBuilder, storageService, guid, DEBUG_INACTIVE_NAV_LOG);
    });

    nube.on('product:variant_selected', async (state) => {
      await handleVariantSelect(state, storageService, guid);
    });

    nube.on('cart:add:success', async (state) => {
      await handleCartAdd(state, storageService, guid);
    });

    nube.on('cart:update', async (state) => {
      await handleCartUpdate(state, storageService, guid);
    });

    nube.on('cart:remove:success', async (state) => {
      await handleCartRemove(state, storageService, guid);
    });

    nube.on('cart:view', async (state) => {
      await handleCartView(state, guid);
    });

    console.log('[NubeSDK] App initialized successfully');

  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Error desconocido';

    console.error('[NubeSDK] Fatal error:', errorMessage, error);
    renderError(nube, errorMessage);
  }
}