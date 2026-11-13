import axiosApi from 'axios';
import { getSessionToken } from '@tiendanube/nexo';

import nexo from '../NexoClient';

const axios = axiosApi.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

axios.interceptors.request.use(
  async (config) => {
    console.log('🔧 [Axios Interceptor] Request intercepted');
    console.log('🔧 [Axios Interceptor] URL:', config.url);
    console.log('🔧 [Axios Interceptor] Method:', config.method);
    console.log('🔧 [Axios Interceptor] Base URL:', config.baseURL);
    
    if (config.headers) {
      try {
        // SOLO DEV LOCAL: getSessionToken(nexo) requiere el postMessage bridge del iframe real
        // de TiendaNube — corriendo standalone en el navegador no hay iframe y esa llamada nunca
        // resuelve. VITE_DEV_JWT permite probar la UI contra el backend local sin ese iframe.
        // Sacar VITE_DEV_JWT del .env restaura el camino real de Nexo automáticamente.
        const devJwt = import.meta.env.VITE_DEV_JWT;
        console.log(devJwt ? '🔑 [Axios Interceptor] Using VITE_DEV_JWT bypass (local dev only)' : '🔑 [Axios Interceptor] Getting session token from Nexo...');
        const token = devJwt || (await getSessionToken(nexo));
        console.log('✅ [Axios Interceptor] Token received:', token ? token.substring(0, 50) + '...' : 'NULL');
        config.headers['Authorization'] = `Bearer ${token}`;
        console.log('✅ [Axios Interceptor] Authorization header set');
      } catch (error) {
        console.error('❌ [Axios Interceptor] Error getting token:', error);
      }
    }
    
    console.log('📤 [Axios Interceptor] Final headers:', JSON.stringify(config.headers, null, 2));
    return config;
  },
  (error) => {
    console.error('❌ [Axios Interceptor] Request error:', error);
    return Promise.reject(error);
  },
);

export default axios;
