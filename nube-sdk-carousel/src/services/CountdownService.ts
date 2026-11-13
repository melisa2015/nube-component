import type { SmartCountdown } from "../types";
import { calculateCountdown } from "../utils/countdown";

/**
 * Temporizador de los contadores `SmartCountdown` de los banners.
 *
 * El cálculo puro ya estaba en `utils/countdown.ts`; lo que estaba duplicado
 * era la parte temporal —arrancar el `setInterval`, decidir el texto de la
 * primera pintura, ocultar al vencer y cortar el timer— y cada consumidor
 * exponía su countdown con su propia copia de eso. Acá vive una sola vez.
 *
 * Una instancia por consumidor, registrada por `ownerKey`: timer, config y
 * callback son independientes, así que el modal puede contar hasta una fecha
 * distinta de la de los slots de página sin que ninguno sepa del otro. Lo
 * único compartido es el `Map` del final, que existe para que registrar de
 * nuevo con la misma clave sustituya al timer anterior en lugar de dejar dos
 * vivos.
 *
 * No sabe nada de slots ni de `nube`: el consumidor le pasa un callback y
 * recibe el texto vigente.
 */

/**
 * `calculateCountdown` devuelve este centinela cuando la fecha ya pasó o es
 * inválida. Acá se traduce a texto vacío: vencido el contador, el número se
 * oculta en vez de pintar "00d 00h 00m 00s".
 */
const EXPIRED = "00d 00h 00m 00s";

const TICK_MS = 1000;

export interface CountdownHandle {
  /**
   * Texto para la primera pintura, sin esperar al próximo tick. Vacío si el
   * contador ya venció, en cuyo caso no hay timer.
   */
  getText(): string;
  /** Corta el tick. Idempotente. */
  stop(): void;
}

interface CountdownInstance {
  intervalId: ReturnType<typeof setInterval> | null;
  text: string;
}

/**
 * Estado de navegación: el worker se reutiliza entre páginas, así que sin este
 * `Map` el contador de la página anterior seguiría corriendo y pintando sus
 * slots sobre la página nueva.
 */
const instances = new Map<string, CountdownInstance>();

/**
 * Registra un contador para `ownerKey` y devuelve su handle.
 *
 * Reemplaza el timer anterior de la misma clave, que es lo que cubre la
 * carrera entre navegaciones: una llamada async vieja que llega tarde no deja
 * dos timers vivos, deja el suyo.
 *
 * `onTick` es síncrono y recibe el texto vigente ("" al vencer, una sola vez).
 * No se dispara en el registro: el consumidor pinta la primera vez con
 * `getText()`, para no provocar un render extra en la carga.
 */
export function startCountdown(
  ownerKey: string,
  config: SmartCountdown,
  onTick: (text: string) => void
): CountdownHandle {
  stopCountdown(ownerKey);

  const instance: CountdownInstance = { intervalId: null, text: "" };
  instances.set(ownerKey, instance);

  const initial = calculateCountdown(config);

  // Vencido antes de empezar: ni timer ni texto. El banner igual se renderiza
  // (lo decide `Banner`), solo que sin número.
  if (initial === EXPIRED) {
    return handleFor(ownerKey);
  }

  instance.text = initial;

  instance.intervalId = setInterval(() => {
    const current = calculateCountdown(config);

    // Se corta antes de notificar: el callback ya no debe volver a disparar.
    if (current === EXPIRED) {
      stopTimerOf(instance);
      instance.text = "";
      console.log(`[BrainDW] Contador ${ownerKey} vencido; se detiene.`);
      notify(ownerKey, onTick, "");
      return;
    }

    instance.text = current;
    notify(ownerKey, onTick, current);
  }, TICK_MS);

  return handleFor(ownerKey);
}

/** Corta el contador de `ownerKey`. Idempotente. */
export function stopCountdown(ownerKey: string): void {
  const instance = instances.get(ownerKey);

  if (!instance) {
    return;
  }

  stopTimerOf(instance);
  instances.delete(ownerKey);
}

function stopTimerOf(instance: CountdownInstance): void {
  if (instance.intervalId !== null) {
    clearInterval(instance.intervalId);
    instance.intervalId = null;
  }
}

function handleFor(ownerKey: string): CountdownHandle {
  return {
    // Se lee del Map y no de una copia: si la instancia fue detenida o
    // sustituida, el handle viejo no puede devolver un texto que ya no existe.
    getText: () => instances.get(ownerKey)?.text ?? "",
    stop: () => stopCountdown(ownerKey)
  };
}

/**
 * Un error del consumidor no puede dejar el timer vivo re-disparando errores
 * cada segundo: se corta y el texto se oculta. El slot lo limpia el propio
 * consumidor, que es el que sabe cuál era.
 */
function notify(
  ownerKey: string,
  onTick: (text: string) => void,
  text: string
) {
  try {
    onTick(text);
  } catch (error) {
    console.error(
      `[BrainDW] Error en el tick del countdown (${ownerKey}):`,
      error
    );
    stopCountdown(ownerKey);
  }
}
