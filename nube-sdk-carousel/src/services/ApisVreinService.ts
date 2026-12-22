import type { NubeSDK, NubeSDKState, Category, ProductPageData, ProductDetails, Search, SearchPage, WithProductList, AppLocation, Customer } from '@tiendanube/nube-sdk-types';
import { renderAllSlots } from '../render/renderAllSlots';
import { categoryViewedPersistence, productViewedPersistence, searchResultsPersistence, searchEmptyPersistence } from '../apis/PersistenceServiceV2';
import { carouselClickMetrics } from '../apis/MetricsServiceV2';
import { categoryViewCapture, productViewCapture } from '../apis/CaptureServiceV2';
import { fetchProductByIdv2 } from '../apis/NubeService';
import { CategoryProduct } from '../types';
import { IStrategyContext, StrategyType } from './ContextBuilder';

interface sendApisVreinParams {
    strategyType: StrategyType,
    state: NubeSDKState,
    guid: string,
    lastUrl: string | undefined,
    url: string,
    context: IStrategyContext,
    storeId: string,
    nube: NubeSDK
}

export async function sendApisVrein(params: sendApisVreinParams) {
    const {
        strategyType,
        state,
        guid,
        lastUrl,
        url,
        context,
        storeId,
        nube,
    } = params;

    const basePayload = {
        store_id: state.store.id,
        url: state.location.url,
        guid,
        email: (state.customer as Customer)?.contact?.email ?? '',
    };

    switch (strategyType) {
        case 'category': {
            const category = state.location.page?.data as Category | undefined;

            // Persistencia: category_view (aislada para no bloquear el capture)
            if (category?.id != null) {
                try {
                    await categoryViewedPersistence({
                        ...basePayload,
                        categoryId: category.id,
                        categoryName: category.name ?? '',
                    });
                } catch (error) {
                    console.error('[BrainDW] categoryViewedPersistence failed:', error);
                }
            } else {
                console.warn('[BrainDW] category page without data, skipping persistence');
            }

            // Capture: category_view (fallback seguro cuando falta el id)
            await categoryViewCapture({
                store_id: state.store.id.toString(),
                guid,
                categoryCode: category?.id != null ? String(category.id) : '',
            });
            break;
        }

        case 'product': {
            const queries = (state.location as AppLocation).queries;
            let productId, shelfId, type;
            if (Object.keys(queries).length > 0) {
                productId = queries.productId;
                shelfId = queries.shelfId;
                type = queries.type;
                console.log('[BrainDW] Parametros obtenidos del estado nubeSDK: ', queries);
            } else {
                const urlParams = new URL(state.location.url).searchParams;
                productId = urlParams.get('productId');
                shelfId = urlParams.get('shelfId');
                type = urlParams.get('type');
                console.log('[BrainDW] Parametros obtenidos por url: ', { productId, shelfId, type });
            }

            const details = state.location.page?.data as ProductPageData | undefined;
            const product = details?.product as ProductDetails | undefined;

            if (!product) {
                console.warn('[BrainDW] product page without product data, skipping product_view');
                break;
            }

            const result = await fetchProductByIdv2(product.id, state.store.id);

            const categories: CategoryProduct[] = result?.product?.categories ?? [];

            const categoryx =
                categories.find(cat => cat.parent !== null) ??
                categories?.[0];

            const categoryData = categoryx && {
                id: categoryx.id,
                name: categoryx.name?.es,
            };

            const categoryid = categoryData?.id ? String(categoryData.id) : "";
            const categoryname = categoryData?.name;
            const price = product?.variants?.[0]?.price ?? null;

            // Persistencia: product_view (aislada para no bloquear capture ni métricas)
            try {
                await productViewedPersistence({
                    ...basePayload,
                    productId: product.id.toString(),
                    productName: product?.name?.es,
                    price,
                    brand: product?.brand,
                    categoryName: categoryname,
                    categoryId: categoryid,
                    imageUrl: product?.images?.[0]?.src || '',
                    productUrl: state.location.url,
                });
            } catch (error) {
                console.error('[BrainDW] productViewedPersistence failed:', error);
            }

            // Capture: product_view
            await productViewCapture({
                store_id: state.store.id.toString(),
                guid,
                product: {
                    id: product.id.toString(),
                    title: product?.name?.es,
                    image: product?.images?.[0]?.src || '',
                    url: state.location.url,
                    brand: product?.brand,
                    categoryCode: categoryid,
                    price: price ?? '',
                }
            });

            if (lastUrl !== url && lastUrl !== undefined) {
                console.log('[BrainDW] Detección simulado de Click en productos');

                // Métrica: carouselclic
                await carouselClickMetrics({
                    store_id: state.store.id,
                    sessionId: shelfId as string,
                    guid,
                    url: state.location.url,
                    eventType: type === 'bdw' ? 'shelfBDW' : 'shelfNAT',
                    shelfId: shelfId as string,
                    productData: {
                        productId: productId as string,
                        productName: product?.name?.es
                    }
                }).catch(err => {
                    console.warn('[BrainDW] carouselClickMetrics failed:', err);
                });
            }
            break;
        }

        case 'search': {
            const search =
                (state.location.queries as Search | undefined)?.q ??
                new URLSearchParams(new URL(url).search).get('q') ??
                '';
            const page = state.location.page as SearchPage;
            const data = page?.data as WithProductList;
            const res = data?.products?.length || 0;

            const effectiveStrategy: StrategyType = res === 0 ? 'no-search' : 'search';
            await renderAllSlots(nube, storeId, effectiveStrategy, context, guid);

            if (res > 0) {
                // Persistencia: search_results
                await searchResultsPersistence({
                    ...basePayload,
                    query: search,
                    results: res
                });
            } else {
                // Persistencia: search_empty
                await searchEmptyPersistence({
                    ...basePayload,
                    query: search
                });
            }
            break;
        }
    }
}