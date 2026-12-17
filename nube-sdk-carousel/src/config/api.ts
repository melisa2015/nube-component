export function getApiBaseUrl(): string {
    // En producción, VITE_API_BASE_URL debe apuntar al backend real.
    // localhost se mantiene solo como fallback de desarrollo local.
    return import.meta.env.VITE_API_BASE_URL ?? 'https://components.vrein.ai/api/tiendanube';
}