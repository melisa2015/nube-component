import type { NubeSDKState, ProductPage } from "@tiendanube/nube-sdk-types";
import AsyncStorageService from "./AsyncStorageService";

/**
 * ContextBuilder
 * Construye el contexto apropiado según el tipo de página para enviar al backend
 *
 * Tipos de páginas soportadas y sus contextos:
 * - HOME: lastCategory, lastProducts, cartProducts, searchTerm, zipCode
 * - PRODUCT: productId, categoryId, subcategoryId, allCategories, lastProducts, lastSku, cartProducts, zipCode
 * - CATEGORY: categoryId, filters, lastProducts, cartProducts, zipCode
 * - SEARCH: searchTerm, lastCategory, zipCode
 */

export type StrategyType = 'home' | 'product' | 'category' | 'search' | 'no-search';

export interface IStrategyContext {
  // HOME
  lastCategory?: string;
  lastProducts?: string[];
  cartProducts?: string[];
  searchTerm?: string;
  // PRODUCT
  productId?: string;
  categoryId?: string;
  subcategoryId?: string;
  allCategories?: string[];
  lastSku?: string;
  // CATEGORY
  filters?: Record<string, string>;
}

class ContextBuilder {
  private storageService: AsyncStorageService;

  constructor(storageService: AsyncStorageService) {
    this.storageService = storageService;
  }

  /**
   * Detect page type from NubeSDK state
   */
  detectPageType(state: Readonly<NubeSDKState>): StrategyType {
    const pageType = state.location.page.type;

    // Map NubeSDK page types to our strategy types
    switch (pageType) {
      case 'home':
        return 'home';
      case 'product':
        return 'product';
      case 'category':
        return 'category';
      case 'search':
        return 'search';
      default:
        console.warn('[ContextBuilder] Unknown page type, defaulting to home:', pageType);
        return 'home';
    }
  }

  /**
   * Build context for HOME page
   */
  async buildHomeContext(): Promise<IStrategyContext> {
    const [lastCategory, lastProducts, cartProducts, searchTerm] = await Promise.all([
      this.storageService.getItem('lastCategory'),
      this.storageService.getItem('lastProducts'),
      this.storageService.getItem('cartProducts'),
      this.storageService.getItem('searchTerm'),
      this.storageService.getItem('zipCode'),
    ]);

    return {
      lastCategory: lastCategory || '',
      lastProducts: lastProducts || [],
      cartProducts: cartProducts || [],
      searchTerm: searchTerm || '',
    };
  }

  /**
   * Build context for PRODUCT page (PDP - Product Detail Page)
   */
  async buildProductContext(state: Readonly<NubeSDKState>): Promise<IStrategyContext> {
    let productId: string | undefined;
    const pageType = state.location.page.type;

    if (!pageType) {
      console.warn('[ContextBuilder] No product data in state for PRODUCT page');
      return {};
    }

    const page = state.location.page;

    if ('data' in page && page.data && 'product' in page.data && 'id' in page.data.product) {
      productId = String(page.data.product.id);
    }

    const [lastCategory, lastProducts, cartProducts] = await Promise.all([
      this.storageService.getItem('lastCategory'),
      this.storageService.getItem('lastProducts'),
      this.storageService.getItem('cartProducts'),
    ]);

    // Update last viewed product
    if (productId !== undefined) {
      await this.storageService.updateLastProducts(productId);
    }

    // Extract categories from product
    const allCategories =
      'data' in page
        ? ((page as ProductPage).data.product.categories ?? []).map(id =>
          String(id)
        )
        : [];
    const categoryId = allCategories[allCategories.length - 1] ?? '';
    const subcategoryId = '';

    const lastSku = await this.storageService.getItem('lastSku');

    return {
      productId,
      categoryId,
      subcategoryId,
      allCategories,
      lastCategory: lastCategory || '',
      lastProducts: lastProducts || [],
      lastSku: lastSku || '',
      cartProducts: cartProducts || [],
    };

  }

  /**
   * Build context for CATEGORY page (PLP - Product List Page)
   */
  async buildCategoryContext(state: Readonly<NubeSDKState>): Promise<IStrategyContext> {
    let categoryId: string | undefined;
    const pageType = state.location.page.type;
    if (!pageType) {
      console.warn('[ContextBuilder] No category data in state for CATEGORY page');
      return {};
    }

    const page = state.location.page;

    if ('data' in page && page.data && 'id' in page.data) {
      categoryId = String(page.data.id);
      await this.storageService.updateLastCategory(categoryId);
    }

    const productIds = state?.cart?.items?.map(item => item.product_id.toString());

    if (productIds) {
      await this.storageService.updateCartProducts(productIds);
    }

    const [lastProducts, cartProducts] = await Promise.all([
      this.storageService.getItem('lastProducts'),
      this.storageService.getItem('cartProducts'),
    ]);

    // Extract filters from query params
    const filters: Record<string, string> = {};
    if (state.location.queries) {
      Object.entries(state.location.queries).forEach(([key, value]) => {
        if (key !== 'braindw_hash' && key !== 'branchOffice') {
          filters[key] = value as string;
        }
      });
    }

    return {
      categoryId,
      filters,
      lastProducts: lastProducts || [],
      cartProducts: cartProducts || [],
    };
  }

  /**
   * Build context for SEARCH page
   */
  async buildSearchContext(state: Readonly<NubeSDKState>): Promise<IStrategyContext> {
    // Extract search term from queries or search state
    type LocationWithQuery = {
      queries?: {
        q?: string;
        search?: string;
      };
      query?: {
        q?: string;
      };
    };

    const location = state.location as LocationWithQuery;

    const searchTerm =
      location.queries?.q ||
      location.queries?.search ||
      location.query?.q ||
      '';

    // Update search term in storage
    if (searchTerm) {
      await this.storageService.updateSearchTerm(searchTerm);
    }

    const [lastCategory] = await Promise.all([
      this.storageService.getItem('lastCategory'),
      this.storageService.getItem('zipCode'),
    ]);

    return {
      searchTerm,
      lastCategory: lastCategory || '',
      cartProducts: [],
      lastProducts: [],
      categoryId: '',
      productId: '',
    };
  }

  /**
   * Build appropriate context based on page type
   */
  async buildContext(state: Readonly<NubeSDKState>): Promise<{
    strategyType: StrategyType;
    context: IStrategyContext;
  }> {
    const strategyType = this.detectPageType(state);
    let context: IStrategyContext = {};

    switch (strategyType) {
      case 'home':
        context = await this.buildHomeContext();
        break;
      case 'product':
        context = await this.buildProductContext(state);
        break;
      case 'category':
        context = await this.buildCategoryContext(state);
        break;
      case 'search':
        context = await this.buildSearchContext(state);
        break;
    }

    return { strategyType, context };
  }
}

export default ContextBuilder;
