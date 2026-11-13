import type { NubeSDKState } from "@tiendanube/nube-sdk-types";
import AsyncStorageService from "../services/AsyncStorageService";

export async function updateNavigationState(
  state: Readonly<NubeSDKState>,
  storageService: AsyncStorageService
) {
  const pageType = state.location.page.type;

  // Producto visitado
  if (pageType === 'product') {
    const productId = state.location.page?.data?.product?.id?.toString();
    if (productId) {
      await storageService.updateLastProducts(productId);
    }
  }

  // Categoría visitada
  if (pageType === 'category') {
    const categoryId = state.location.page?.data?.id?.toString(); 
    if (categoryId) {
      await storageService.updateLastCategory(categoryId);
    }
  }

  // Búsqueda
  if (pageType === 'search') {
    const searchTerm =
      (state.location as { search?: { query?: string } })?.search?.query ||
      new URL(state.location.url).searchParams.get('q') ||
      '';

    if (searchTerm) {
      await storageService.updateSearchTerm(searchTerm);
      console.log('[BrainDW] Búsqueda detectada:', searchTerm);
    }
  }
}