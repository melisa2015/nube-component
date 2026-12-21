import type { NubeSDKState } from "@tiendanube/nube-sdk-types";
import type AsyncStorageService from "../services/AsyncStorageService";
import {
  resolveDebugMode,
  // Mock deshabilitado: ?vrein_mock ya no activa datos mock.
  // resolveMockMode,
  resolveOverrideMode,
} from "./debugMode";

/**
 * Overrides de desarrollo/QA.
 *
 * Antes de este módulo, los IDs de QA vivían como reasignaciones en línea
 * dentro de los renderizadores: `storeId = "3916860"` mutaba el parámetro a
 * mitad del bucle (el primer carrusel usaba la tienda real y el resto la de
 * QA), y el carrusel de QA reemplazaba `block.Block1` con el string escrito a
 * mano. Los valores se conservan acá; lo que cambia es que se resuelven en un
 * solo lugar y solo cuando el modo debug está activo.
 *
 * Ninguno de estos valores debe llegar a producción: `resolveDebugOverrides`
 * devuelve todos en `null` cuando el modo debug está inactivo, y `main.tsx`
 * no registra ningún listener en ese caso.
 */

/** Tienda de QA: tiene datos de carrusel para poder probar. */
export const DEBUG_STORE_OVERRIDE_ID: string | null = import.meta.env.DEV ? "3916860" : null;

/** Carrusel de QA: se usa en el modal en lugar del `block.Block1` configurado. */
export const DEBUG_CAROUSEL_OVERRIDE_ID: string | null = import.meta.env.DEV ? "BDW-Home-Carrusel-5" : null;

export interface IDebugOverrides {
  /** Gate maestro. Si es false, todo lo demás queda en null/false. */
  debug: boolean;
  // Mock deshabilitado: ?vrein_mock ya no se resuelve.
  // /** Servir banners desde el fixture en vez de la API real. */
  // useMock: boolean;
  /** Tienda de QA a usar en lugar de la real, o null para usar la real. */
  storeIdOverride: string | null;
}

const INACTIVE: IDebugOverrides = {
  debug: false,
  // useMock: false,
  storeIdOverride: null,
};

let current: IDebugOverrides = INACTIVE;

/**
 * Resuelve el estado de debug/QA para una URL dada y lo deja disponible para
 * los renderizadores. Debe llamarse en cada navegación (y en el load inicial)
 * antes de renderizar, igual que se hacía con `resolveDebugMode`.
 *
 * Se llama en el load y en `location:updated`, así que cambiar el query param
 * a mano y navegar surte efecto sin reconstruir el bundle.
 */
export async function resolveDebugOverrides(
  state: NubeSDKState,
  storageService: AsyncStorageService
): Promise<IDebugOverrides> {
  const debug = await resolveDebugMode(state, storageService);

  if (!debug) {
    current = INACTIVE;
    return current;
  }

  // Mock deshabilitado: no se llama a resolveMockMode; ?vrein_mock se ignora.
  // const [useMock, overridesOn] = await Promise.all([
  //   resolveMockMode(state, storageService),
  //   resolveOverrideMode(state, storageService),
  // ]);
  const overridesOn = await resolveOverrideMode(state, storageService);

  current = {
    debug: true,
    // useMock,
    storeIdOverride: overridesOn ? DEBUG_STORE_OVERRIDE_ID : null,
  };

  console.log("[Debug] overrides:", current);

  return current;
}

export function getDebugOverrides(): IDebugOverrides {
  return current;
}

// Mock deshabilitado: ?vrein_mock ya no se resuelve; los datos mock no se cargan.
// /** ¿Se sirven banners desde el fixture? Solo puede ser true con debug activo. */
// export function isMockEnabled(): boolean {
//   return current.useMock;
// }

/**
 * Store real -> store de QA cuando el override está activo.
 * Se llama una sola vez por render, antes de los loops, para que todos los
 * carruseles de la página usen la misma tienda.
 */
export function resolveStoreId(realStoreId: string): string {
  return current.storeIdOverride ?? realStoreId;
}


