import type { NubeSDK } from "@tiendanube/nube-sdk-types";
import { getGuidv2 } from "../apis/GuidServiceV2";
import { generateGuid } from "../utils/guid";

export interface IStorageData {
  guid?: string;
  sessionId?: string;
  lastCategory?: string;
  lastProducts?: string[];
  cartProducts?: string[];
  searchTerm?: string;
  lastSku?: string;
  zipCode?: string;
  events?: Array<{
    action: string;
    timestamp: number;
    data: unknown;
  }>;
  lastUrl?: string;
  debugMode?: boolean;
  mockMode?: boolean;
  overrideMode?: boolean;
  modalShown?: Record<string, boolean>;
}

const DEFAULT_STORAGE_DATA: Partial<IStorageData> = {};

class AsyncStorageService {
  private nube: NubeSDK;
  private readonly STORAGE_KEY = 'braindw_data';

  constructor(nube: NubeSDK) {
    this.nube = nube;
    console.log('[AsyncStorageService] Initialized');
  }

  private async getStorage() {
    const apis = this.nube.getBrowserAPIs();

    if (!apis?.asyncLocalStorage) {
      throw new Error('asyncLocalStorage not available in this context');
    }

    return apis.asyncLocalStorage;
  }

  /**
   * Get all stored data
   */
  async getData(): Promise<IStorageData> {
    try {
      const storage = await this.getStorage();
      const stored = await storage.getItem(this.STORAGE_KEY);

      const parsedData: IStorageData = stored ? JSON.parse(stored) : {};

      return {
        ...DEFAULT_STORAGE_DATA,
        ...parsedData,
      };
    } catch (error) {
      console.error('[AsyncStorageService] Error getting data:', error);
      return {
        ...DEFAULT_STORAGE_DATA,
      };
    }
  }

  /**
   * Set specific key in storage
   */
  async setItem<K extends keyof IStorageData>(
    key: K,
    value: IStorageData[K]
  ): Promise<void> {
    try {
      const storage = await this.getStorage();
      const data = await this.getData();

      if (value === undefined) {
        delete data[key]; // opcional: eliminar del storage si value es undefined
      } else {
        data[key] = value;
      }

      await storage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('[AsyncStorageService] Error setting item:', error);
    }
  }

  /**
   * Get specific key
   */
  async getItem<K extends keyof IStorageData>(
    key: K
  ): Promise<IStorageData[K] | undefined> {
    try {
      const data = await this.getData();
      return data[key];
    } catch (error) {
      console.error('[AsyncStorageService] Error getting item:', error);
      return undefined;
    }
  }

  /**
   * GUID
   */
  async getOrCreateGuid(): Promise<string> {
    const existing = await this.getItem('guid');

    if (existing) {
      return existing;
    }

    const guid = generateGuid();
    await this.setItem('guid', guid);

    return guid;
  }

  /**
   * Update last category
   */
  async updateLastCategory(categoryId: string): Promise<void> {
    await this.setItem('lastCategory', categoryId);
  }

  /**
 * Update last SKU
 */
  async updateLastSku(sku: string): Promise<void> {
    await this.setItem('lastSku', sku);
  }

  /**
   * Update last viewed products (máx 15)
   */
  async updateLastProducts(productId: string): Promise<void> {
    const lastProducts = (await this.getItem('lastProducts')) || [];

    const updated = [
      productId,
      ...lastProducts.filter((id) => id !== productId),
    ].slice(0, 15);

    await this.setItem('lastProducts', updated);
  }

  /**
   * Update cart products
   */
  async updateCartProducts(productIds: string[]): Promise<void> {
    await this.setItem('cartProducts', productIds.slice(0, 15));
  }

  /**
   * Update search term
   */
  async updateSearchTerm(term: string): Promise<void> {
    await this.setItem('searchTerm', term);
  }

  /**
   * LAST URL
   */
  async updatelastUrl(page: string): Promise<void> {
    await this.setItem('lastUrl', page);
  }

  async getlastUrl(): Promise<string | undefined> {
    return this.getItem('lastUrl');
  }

  /**
   * MODAL SHOW ONCE (por sección, vía asyncLocalStorage)
   */
  async getModalShown(sectionId: string): Promise<boolean> {
    const modalShown = (await this.getItem('modalShown')) || {};
    return Boolean(modalShown[sectionId]);
  }

  async setModalShown(sectionId: string): Promise<void> {
    const modalShown = (await this.getItem('modalShown')) || {};
    modalShown[sectionId] = true;
    await this.setItem('modalShown', modalShown);
  }

  /**
   * MODO DEBUG (por navegador/usuario, vía asyncLocalStorage)
   */
  async isDebugMode(): Promise<boolean> {
    return (await this.getItem('debugMode')) ?? false;
  }

  async setDebugMode(value: boolean): Promise<void> {
    await this.setItem('debugMode', value);
  }

  /**
   * MODO MOCK (?vrein_mock). Solo aplica si el modo debug está activo:
   * controla si los banners se toman del fixture de bannerMock o de la API.
   */
  async isMockMode(): Promise<boolean | undefined> {
    return this.getItem('mockMode');
  }

  async setMockMode(value: boolean): Promise<void> {
    await this.setItem('mockMode', value);
  }

  /**
   * MODO OVERRIDE (?vrein_override). Solo aplica si el modo debug está activo:
   * controla si se usan los IDs de QA (store y carrusel) o los reales.
   */
  async isOverrideMode(): Promise<boolean | undefined> {
    return this.getItem('overrideMode');
  }

  async setOverrideMode(value: boolean): Promise<void> {
    await this.setItem('overrideMode', value);
  }

  async getApiGuidv2(storeId = ""): Promise<string> {
    const existingGuid = await this.getItem("guid");

    if (
      existingGuid &&
      existingGuid !== "null" &&
      existingGuid !== "undefined"
    ) {
      return existingGuid;
    }

    const response = await getGuidv2(existingGuid || "", storeId);

    console.log(
      "[AsyncStorageService] Response GUID Braind:",
      response
    );

    let guid = response?.guid;

    if (
      !guid ||
      guid === "null" ||
      guid === "undefined" ||
      guid.length < 10
    ) {
      guid = await this.getOrCreateGuid();
    }

    await this.setItem("guid", guid);

    return guid;
  }

}

export default AsyncStorageService;