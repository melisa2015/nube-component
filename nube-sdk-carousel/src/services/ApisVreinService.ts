import type { NubeSDK, NubeSDKState, Category, ProductPageData, ProductDetails, Search, SearchPage, WithProductList, AppLocation, Customer } from '@tiendanube/nube-sdk-types';
import { renderCarouselPorSlot } from '../render/carouselRenderer';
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
            const category = state.location.page?.data as Category;

            // Persistencia: category_view
            await categoryViewedPersistence({
                ...basePayload,
                categoryId: category?.id,
                categoryName: category?.name,
            });

            // Capture: category_view
            await categoryViewCapture({
                store_id: state.store.id.toString(),
                guid,
                categoryCode: (state.location.page.data as Category).id.toString()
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

            const details = state.location.page.data as ProductPageData;
            const product = details?.product as ProductDetails;

            const result = await fetchProductByIdv2(product.id, state.store.id);

            const categories: CategoryProduct[] = result.product.categories;

            const categoryx =
                categories.find(cat => cat.parent !== null) ??
                categories[0];

            const categoryData = categoryx && {
                id: categoryx.id,
                name: categoryx.name.es,
            };

            const categoryid = categoryData.id.toString();
            const categoryname = categoryData.name;

            // Persistencia: product_view
            await productViewedPersistence({
                ...basePayload,
                productId: product.id.toString(),
                productName: product?.name?.es,
                price: product?.variants[0].price,
                brand: product?.brand,
                categoryName: categoryname,
                categoryId: categoryid,
                imageUrl: product?.images?.[0]?.src || '',
                productUrl: state.location.url,
            });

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
                    price: product?.variants[0].price,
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
            const search = (state.location.queries as Search).q;
            const page = state.location.page as SearchPage;
            const data = page?.data as WithProductList;
            const res = data?.products?.length || 0;

            // Tracking track
            const carouselsearch = await renderCarouselPorSlot(nube, storeId, strategyType, context, guid);
            if (carouselsearch.length == 0) { console.log('[BrainDW] No llamar capture'); }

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