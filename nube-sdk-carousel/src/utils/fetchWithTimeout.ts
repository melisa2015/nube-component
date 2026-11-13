/**
 * Ejecuta fetch con un timeout de seguridad. Si el servidor no responde
 * dentro de `timeoutMs`, la promesa se rechaza con un error de abort.
 * Evita que una petición colgada bloquee indefinidamente el worker.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}
