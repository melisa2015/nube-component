import type { NubeSDK } from "@tiendanube/nube-sdk-types";
import { getApiBaseUrl } from "../config/api";
import { fetchWithTimeout } from "../utils/fetchWithTimeout";
import { generateGuid, generateSessionId } from "../utils/guid";
import {
  IBrainDWCarouselItem,
  IBrainDWTrackingData,
  CarouselTrackingEvent,
  ISliderProduct,
  ISliderProductsResponse
} from '../types';

// Host externo de BrainDW. NO es el backend Vrein (ver config/api.ts para ese):
// el tracking de carrusel siempre lo consumió s2.braindw.com directamente.
const BRAINDW_TRACKING_BASE_URL = 'https://s2.braindw.com';

const GUID_KEY = 'braindw_guid';
const SESSION_KEY = 'braindw_session';
const EVENTS_KEY = 'braindw_events';
const MAX_PERSISTED_EVENTS = 100;

class BrainDWService {
  private static instance: BrainDWService;

  private readonly nube: NubeSDK;

  private guid: string = '';
  private sessionId: string = '';

  // El storage del worker es async, así que la sesión no puede inicializarse en
  // el constructor. Se inicializa una vez bajo demanda y se memoriza la promesa
  // para no repetir los getItem en cada método. Si falla, se descarta para
  // permitir el reintento en la próxima llamada.
  private sessionReady: Promise<void> | null = null;

  constructor(nube: NubeSDK) {
    this.nube = nube;
  }

  static getInstance(nube: NubeSDK): BrainDWService {
    if (!BrainDWService.instance) {
      BrainDWService.instance = new BrainDWService(nube);
    }
    return BrainDWService.instance;
  }

  /**
   * Storage persistente del worker. No existe `localStorage` acá: la única vía
   * es `getBrowserAPIs().asyncLocalStorage`.
   */
  private getStorage() {
    const storage = this.nube.getBrowserAPIs().asyncLocalStorage;

    if (!storage) {
      throw new Error('asyncLocalStorage not available in this context');
    }

    return storage;
  }

  /**
   * Storage por sesión del worker. Equivalente async de `sessionStorage`.
   */
  private getSessionStorage() {
    const storage = this.nube.getBrowserAPIs().asyncSessionStorage;

    if (!storage) {
      throw new Error('asyncSessionStorage not available in this context');
    }

    return storage;
  }

  private ensureSession(): Promise<void> {
    if (!this.sessionReady) {
      this.sessionReady = this.initSession().catch((error) => {
        this.sessionReady = null;
        throw error;
      });
    }

    return this.sessionReady;
  }

  /**
   * Initialize session with GUID and session ID
   */
  private async initSession(): Promise<void> {
    this.guid = await this.getOrCreateGuid();
    this.sessionId = await this.getOrCreateSessionId();

    console.log('[BrainDWService] Session initialized:', {
      guid: this.guid,
      sessionId: this.sessionId
    });
  }

  /**
   * Get or create GUID for user tracking
   */
  private async getOrCreateGuid(): Promise<string> {
    const storage = this.getStorage();
    let guid = await storage.getItem(GUID_KEY);

    if (!guid) {
      guid = generateGuid();
      await storage.setItem(GUID_KEY, guid);
    }

    return guid;
  }

  /**
   * Get or create session ID
   */
  private async getOrCreateSessionId(): Promise<string> {
    const storage = this.getSessionStorage();
    let sessionId = await storage.getItem(SESSION_KEY);

    if (!sessionId) {
      sessionId = generateSessionId();
      await storage.setItem(SESSION_KEY, sessionId);
    }

    return sessionId;
  }

  /**
   * Get current URL path info for tracking. La URL viene del estado del SDK:
   * en el worker no hay `window.location`. Conserva el formato histórico
   * `home/1<path><search>//` que espera el endpoint de tracking.
   */
  private getCurrentUrlPath(): string {
    const url = this.nube.getState().location.url;

    try {
      const { pathname, search } = new URL(url);
      return `home/1${pathname}${search}//`;
    } catch {
      return `home/1${url}//`;
    }
  }

  /**
   * Fetch carousel configurations from BrainDW API
   */
  async fetchCarouselConfigs(trackingData: IBrainDWTrackingData): Promise<IBrainDWCarouselItem[]> {
    try {
      const params = new URLSearchParams({
        HASH: trackingData.hash,
        branchOffice: trackingData.branchOffice?.toString() || '1',
        email: trackingData.email || '',
        u: trackingData.u || this.getCurrentUrlPath(),
        guid: this.guid,
        sessionId: this.sessionId,
        storeId: trackingData.storeId,
      });

      if (trackingData.whitelabel !== undefined) {
        params.append('whitelabel', '');
      }

      const url = `${BRAINDW_TRACKING_BASE_URL}/tracking/track?${params.toString()}`;

      console.log('[BrainDWService] Fetching carousel configs from:', url);

      const response = await fetchWithTimeout(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`BrainDW API error: ${response.status} ${response.statusText}`);
      }

      const data: IBrainDWCarouselItem[] = await response.json();

      console.log('[BrainDWService] Received carousel configs:', data.length);

      return data;
    } catch (error) {
      console.error('[BrainDWService] Error fetching carousel configs:', error);
      throw error;
    }
  }

  /**
   * Fetch product details by SKU from TiendaNube
   */

  /**
   * Track carousel events (views, clicks, impressions)
   */
  async trackEvent(event: CarouselTrackingEvent, trackingApiUrl?: string): Promise<void> {
    try {
      // For now, just log the event. You can implement actual tracking here
      console.log('[BrainDWService] Tracking event:', event);

      // Store event in storage for persistence
      await this.persistEvent(event);

      // Optional: Send to analytics endpoint
      if (trackingApiUrl) {
        await this.sendTrackingEvent(event, trackingApiUrl);
      }

      // Send Google Analytics event if available
      this.sendGoogleAnalyticsEvent(event);

    } catch (error) {
      console.error('[BrainDWService] Error tracking event:', error);
      // Don't throw error to avoid breaking the widget
    }
  }

  /**
   * Persist tracking events locally
   */
  private async persistEvent(event: CarouselTrackingEvent): Promise<void> {
    try {
      const storage = this.getStorage();
      const events = JSON.parse((await storage.getItem(EVENTS_KEY)) || '[]');

      events.push(event);

      // Keep only last 100 events
      if (events.length > MAX_PERSISTED_EVENTS) {
        events.splice(0, events.length - MAX_PERSISTED_EVENTS);
      }

      await storage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch (error) {
      console.error('[BrainDWService] Error persisting event:', error);
    }
  }

  /**
   * Send tracking event to analytics endpoint
   */
  private async sendTrackingEvent(event: CarouselTrackingEvent, trackingApiUrl: string): Promise<void> {
    try {
      await fetchWithTimeout(trackingApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
        mode: 'cors',
      });
    } catch (error) {
      console.error('[BrainDWService] Error sending tracking event:', error);
    }
  }

  /**
   * Send Google Analytics event. `gtag`/`ga` son globals del main thread: en el
   * worker no existen, así que se resuelven desde `globalThis` y el envío es un
   * no-op cuando el host no los inyectó.
   */
  private sendGoogleAnalyticsEvent(event: CarouselTrackingEvent): void {
    try {
      const analytics = globalThis as {
        gtag?: (...args: unknown[]) => void;
        ga?: (...args: unknown[]) => void;
      };

      if (typeof analytics.gtag === 'function') {
        analytics.gtag('event', event.action, {
          event_category: event.section,
          event_label: event.product ? `${event.product.name}(${event.product.sku})` : event.section,
          custom_map: {
            section: event.section,
            product_id: event.product?.id,
            product_sku: event.product?.sku,
          }
        });
      } else if (typeof analytics.ga === 'function') {
        // Legacy Google Analytics
        analytics.ga('send', 'event', event.section, event.action,
          event.product ? `${event.product.name}(${event.product.sku})` : event.section);
      }
    } catch (error) {
      console.error('[BrainDWService] Error sending GA event:', error);
    }
  }

  /**
   * Get persisted events
   */
  async getPersistedEvents(): Promise<CarouselTrackingEvent[]> {
    try {
      const events = await this.getStorage().getItem(EVENTS_KEY);
      return JSON.parse(events || '[]');
    } catch (error) {
      console.error('[BrainDWService] Error getting persisted events:', error);
      return [];
    }
  }

  /**
   * Clear persisted events
   */
  async clearPersistedEvents(): Promise<void> {
    try {
      await this.getStorage().removeItem(EVENTS_KEY);
    } catch (error) {
      console.error('[BrainDWService] Error clearing persisted events:', error);
    }
  }

  /**
   * Get current GUID
   */
  async getGuid(): Promise<string> {
    await this.ensureSession();
    return this.guid;
  }

  /**
   * Get current session ID
   */
  async getSessionId(): Promise<string> {
    await this.ensureSession();
    return this.sessionId;
  }
}

export default BrainDWService;
