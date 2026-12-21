import type { NubeSDKState } from "@tiendanube/nube-sdk-types";
import AsyncStorageService from "../services/AsyncStorageService";

const DEV_PARAM = "vrein_dev";
// Alias heredado: sigue aceptándose para no romper links/bookmarks existentes.
const LEGACY_DEV_PARAM = "vrein_desarrollo";
// Mock deshabilitado: ?vrein_mock ya no activa datos mock; con ?vrein_dev=1
// se cargan siempre los datos reales de la API.
// const MOCK_PARAM = "vrein_mock";
const OVERRIDE_PARAM = "vrein_override";

/**
 * Lee un parámetro booleano de la URL actual.
 *
 * Devuelve `null` cuando el parámetro no está presente, para que cada
 * resolver pueda distinguir "no especificado" (usar el valor persistido) de
 * "explícitamente desactivado".
 */
async function readBooleanParam(
  state: NubeSDKState,
  param: string
): Promise<boolean | null> {
  const raw = new URL(state.location.url).searchParams.get(param);

  if (raw === "1" || raw === "true") {
    return true;
  }

  if (raw === "0" || raw === "false") {
    return false;
  }

  return null;
}

/**
 * El output visual del plugin (carruseles, banners, skeletons) solo debe
 * renderizarse para usuarios con este flag activo — nunca para clientes
 * reales en producción. El query param tiene prioridad sobre lo persistido
 * y lo actualiza, para no depender de repetirlo en cada navegación.
 *
 * ?vrein_dev=1 (o "true") activa. ?vrein_dev=0 (o "false") desactiva.
 * Se acepta también el alias heredado ?vrein_desarrollo=1.
 */
export async function resolveDebugMode(
  state: NubeSDKState,
  storageService: AsyncStorageService
): Promise<boolean> {
  const param =
    (await readBooleanParam(state, DEV_PARAM)) ??
    (await readBooleanParam(state, LEGACY_DEV_PARAM));

  if (param !== null) {
    await storageService.setDebugMode(param);
    return param;
  }

  console.log('[Debug] vrein_dev: ', await storageService.isDebugMode());

  return await storageService.isDebugMode();
}

// Mock deshabilitado: se conserva la lógica comentada para poder reactivarla.
// ?vrein_mock ya no activa ni carga datos mock.
//
// /**
//  * Uso de datos mock (banners) dentro del modo debug.
//  *
//  * ?vrein_mock=1 (o "true") fuerza el mock. ?vrein_mock=0 (o "false") fuerza
//  * la API real, que antes no era alcanzable en debug. Sin parámetro se usa lo
//  * persistido y, si nunca se fijó, se assume `true` — que es el comportamiento
//  * previo (el flag era un literal `useMock: true`).
//  */
// export async function resolveMockMode(
//   state: NubeSDKState,
//   storageService: AsyncStorageService
// ): Promise<boolean> {
//   const param = await readBooleanParam(state, MOCK_PARAM);
//
//   if (param !== null) {
//     await storageService.setMockMode(param);
//     return param;
//   }
//
//   return (await storageService.isMockMode()) ?? true;
// }

/**
 * Uso de los IDs de QA (store override y carrusel override) dentro del modo
 * debug. Misma semántica que resolveMockMode, con default `true` para no
 * cambiar el comportamiento previo de quien depura.
 */
export async function resolveOverrideMode(
  state: NubeSDKState,
  storageService: AsyncStorageService
): Promise<boolean> {
  const param = await readBooleanParam(state, OVERRIDE_PARAM);

  if (param !== null) {
    await storageService.setOverrideMode(param);
    return param;
  }

  return (await storageService.isOverrideMode()) ?? true;
}

export { DEV_PARAM, OVERRIDE_PARAM };
// export { DEV_PARAM, MOCK_PARAM, OVERRIDE_PARAM };
