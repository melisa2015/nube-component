import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NubeSDK, NubeSDKState } from "@tiendanube/nube-sdk-types";
import { handleLocationUpdate } from "../src/handlers/handleLocationUpdate";
import ContextBuilder from "../src/services/ContextBuilder";
import type AsyncStorageService from "../src/services/AsyncStorageService";

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  renderAllSlots: vi.fn(),
  renderSlotTypeModal: vi.fn(),
  renderError: vi.fn(),
  clearRenderedSlots: vi.fn(),
}));

vi.mock("../src/apis/apiClient", () => ({
  apiClient: {
    get: (...args: unknown[]) => mocks.get(...args),
    post: (...args: unknown[]) => mocks.post(...args),
  },
}));

vi.mock("../src/render/renderAllSlots", () => ({
  renderAllSlots: (...args: unknown[]) => mocks.renderAllSlots(...args),
}));

vi.mock("../src/render/renderSlotTypeModal", () => ({
  renderSlotTypeModal: (...args: unknown[]) => mocks.renderSlotTypeModal(...args),
}));

vi.mock("../src/render/errorRenderer", () => ({
  renderError: (...args: unknown[]) => mocks.renderError(...args),
}));

vi.mock("../src/render/carouselRenderer", () => ({
  sentImpressions: new Set<string>(),
  clearRenderedSlots: (...args: unknown[]) => mocks.clearRenderedSlots(...args),
}));

const STORE_ID = 123;
const STORE_ID_STR = "123";
const GUID = "guid-test-1234567890";
const EMAIL = "shopper@example.com";
const PRODUCT_URL =
  "https://tienda.com/productos/zapatilla?productId=999&shelfId=shelf-1&type=bdw";

type StorageSeed = {
  lastUrl?: string;
  lastCategory?: string;
  lastProducts?: string[];
  cartProducts?: string[];
  searchTerm?: string;
  lastSku?: string;
};

type PageState = { type: string; data?: unknown };

type StateOptions = {
  url: string;
  page: PageState;
  queries?: Record<string, unknown>;
  slots?: Record<string, unknown>;
  cartItems?: Array<{ product_id: number | string }>;
};

function createStorage(seed: StorageSeed = {}) {
  const data: Record<string, unknown> = { ...seed };
  const spies = {
    getItem: vi.fn(async (key: string) => data[key]),
    setItem: vi.fn(async (key: string, value: unknown) => {
      data[key] = value;
    }),
    getlastUrl: vi.fn(async () => data.lastUrl as string | undefined),
    updatelastUrl: vi.fn(async (url: string) => {
      data.lastUrl = url;
    }),
    updateLastCategory: vi.fn(async (categoryId: string) => {
      data.lastCategory = categoryId;
    }),
    updateLastProducts: vi.fn(async (productId: string) => {
      const current = (data.lastProducts as string[] | undefined) ?? [];
      data.lastProducts = [
        productId,
        ...current.filter((id) => id !== productId),
      ].slice(0, 15);
    }),
    updateCartProducts: vi.fn(async (productIds: string[]) => {
      data.cartProducts = productIds.slice(0, 15);
    }),
    updateSearchTerm: vi.fn(async (term: string) => {
      data.searchTerm = term;
    }),
    getModalShown: vi.fn(async () => false),
    setModalShown: vi.fn(async () => undefined),
  };

  return {
    storage: spies as unknown as AsyncStorageService,
    spies,
    data,
  };
}

function createState(options: StateOptions): NubeSDKState {
  return {
    store: { id: STORE_ID },
    customer: { contact: { email: EMAIL } },
    location: {
      url: options.url,
      queries: options.queries,
      page: options.page,
    },
    ui: {
      slots: options.slots ?? { before_footer: {}, home_slider: {} },
    },
    cart: { items: options.cartItems ?? [] },
  } as unknown as NubeSDKState;
}

function createNube(state: NubeSDKState) {
  const clearSlot = vi.fn();
  const render = vi.fn();
  const nube = {
    clearSlot,
    render,
    getState: vi.fn(() => state),
    on: vi.fn(),
  } as unknown as NubeSDK;

  return { nube, clearSlot, render };
}

async function runFlow(options: { state: NubeSDKState; seed?: StorageSeed }) {
  const storageFixture = createStorage(options.seed);
  const contextBuilder = new ContextBuilder(storageFixture.storage);
  const { nube, clearSlot } = createNube(options.state);

  await handleLocationUpdate(
    nube,
    options.state,
    STORE_ID_STR,
    contextBuilder,
    storageFixture.storage,
    GUID
  );

  return { ...storageFixture, nube, clearSlot };
}

function postCalls() {
  return mocks.post.mock.calls.map(([endpoint, body]) => ({
    endpoint: endpoint as string,
    body: body as Record<string, unknown>,
  }));
}

function bodiesFor(endpoint: string) {
  return postCalls()
    .filter((call) => call.endpoint === endpoint)
    .map((call) => call.body);
}

function makeCategoryState() {
  return createState({
    url: "https://tienda.com/zapatillas?page=2&color=rojo&branchOffice=1&braindw_hash=abc",
    queries: {
      page: "2",
      color: "rojo",
      branchOffice: "1",
      braindw_hash: "abc",
    },
    page: {
      type: "category",
      data: { id: 55, name: "Calzado" },
    },
  });
}

function makeProductState(options?: {
  url?: string;
  queries?: Record<string, unknown>;
  productCategories?: number[];
  variants?: unknown[];
}) {
  return createState({
    url: options?.url ?? PRODUCT_URL,
    queries:
      options?.queries ??
      ({ productId: "999", shelfId: "shelf-1", type: "bdw" } as Record<
        string,
        unknown
      >),
    page: {
      type: "product",
      data: {
        product: {
          id: 999,
          name: { es: "Zapatilla Roja" },
          variants: options?.variants ?? [{ price: "15000" }],
          brand: "Nike",
          images: [{ src: "https://cdn.example.com/zapatilla.jpg" }],
          categories: options?.productCategories ?? [1, 2],
        },
      },
    },
  });
}

function productApiResponse(
  categories: Array<Record<string, unknown>> = [
    {
      id: 10,
      name: { es: "Calzado" },
      parent: null,
      subcategories: [],
    },
    {
      id: 11,
      name: { es: "Running" },
      parent: 10,
      subcategories: [],
    },
  ]
) {
  return {
    product: {
      id: 999,
      name: { es: "Zapatilla Roja" },
      variants: [{ price: "15000" }],
      brand: "Nike",
      images: [{ src: "https://cdn.example.com/zapatilla.jpg" }],
      categories,
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.post.mockReset();
  mocks.get.mockReset();
  mocks.renderAllSlots.mockReset();
  mocks.renderSlotTypeModal.mockReset();
  mocks.renderError.mockReset();
  mocks.clearRenderedSlots.mockReset();

  mocks.post.mockResolvedValue(undefined);
  mocks.get.mockResolvedValue(productApiResponse());
  mocks.renderAllSlots.mockResolvedValue(undefined);
  mocks.renderSlotTypeModal.mockResolvedValue(undefined);
  mocks.renderError.mockImplementation(() => undefined);
  mocks.clearRenderedSlots.mockImplementation(() => undefined);

  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("handleLocationUpdate -> sendApisVrein", () => {
  describe("home", () => {
    it("clears slots, renders home and emits no persistence/capture endpoints", async () => {
      const state = createState({
        url: "https://tienda.com/",
        queries: {},
        page: { type: "home" },
        slots: { before_footer: {}, home_slider: {} },
      });

      const result = await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/anterior" },
      });

      expect(result.clearSlot).toHaveBeenCalledWith("before_footer");
      expect(result.clearSlot).toHaveBeenCalledWith("home_slider");
      expect(mocks.clearRenderedSlots).toHaveBeenCalledTimes(1);
      expect(mocks.renderSlotTypeModal).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "home",
        expect.any(Object),
        GUID,
        result.storage
      );
      expect(mocks.renderAllSlots).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "home",
        expect.any(Object),
        GUID
      );
      expect(mocks.post).not.toHaveBeenCalled();
      expect(mocks.get).not.toHaveBeenCalled();
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        "https://tienda.com/"
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });
  });

  describe("category", () => {
    it("persists category_view and captures category_view with the expected payloads", async () => {
      const state = makeCategoryState();

      const result = await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/" },
      });

      expect(mocks.renderSlotTypeModal).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "category",
        expect.objectContaining({
          categoryId: "55",
          filters: { page: "2", color: "rojo" },
        }),
        GUID,
        result.storage
      );
      expect(mocks.renderAllSlots).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "category",
        expect.objectContaining({
          categoryId: "55",
          filters: { page: "2", color: "rojo" },
        }),
        GUID
      );
      expect(result.spies.updateLastCategory).toHaveBeenCalledWith("55");
      expect(mocks.get).not.toHaveBeenCalled();

      expect(bodiesFor("/persistencia")).toEqual([
        {
          store_id: STORE_ID,
          url: state.location.url,
          email: EMAIL,
          guid: GUID,
          categoryId: "55",
          categoryName: "Calzado",
          event_type: "CategoryView",
        },
      ]);
      expect(bodiesFor("/tracking/capture")).toEqual([
        {
          eventType: "category_view",
          store_id: STORE_ID_STR,
          guid: GUID,
          category: { categoryCode: "55" },
        },
      ]);
      expect(postCalls().map((call) => call.endpoint)).toEqual([
        "/persistencia",
        "/tracking/capture",
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("continues to capture when persistence returns an empty 204-like response", async () => {
      mocks.post.mockResolvedValue(undefined);
      const state = makeCategoryState();

      const result = await runFlow({ state });

      expect(bodiesFor("/persistencia")).toHaveLength(1);
      expect(bodiesFor("/tracking/capture")).toHaveLength(1);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("isolates persistence errors and still captures category_view", async () => {
      mocks.post.mockRejectedValueOnce(
        new Error("API error: 500 Internal Server Error")
      );
      const state = makeCategoryState();

      const result = await runFlow({ state });

      expect(mocks.renderError).not.toHaveBeenCalled();
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(bodiesFor("/persistencia")).toHaveLength(1);
      expect(bodiesFor("/tracking/capture")).toEqual([
        {
          eventType: "category_view",
          store_id: STORE_ID_STR,
          guid: GUID,
          category: { categoryCode: "55" },
        },
      ]);
    });

    it("skips persistence and captures with an empty code when page data is missing", async () => {
      const state = createState({
        url: "https://tienda.com/categoria",
        queries: {},
        page: { type: "category" },
      });

      const result = await runFlow({ state });

      expect(mocks.renderError).not.toHaveBeenCalled();
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(bodiesFor("/persistencia")).toHaveLength(0);
      expect(bodiesFor("/tracking/capture")).toEqual([
        {
          eventType: "category_view",
          store_id: STORE_ID_STR,
          guid: GUID,
          category: { categoryCode: "" },
        },
      ]);
    });
  });

  describe("product", () => {
    it("fetches product details, persists product_view, captures product_view and tracks a simulated click", async () => {
      const state = makeProductState();
      mocks.get.mockResolvedValueOnce(productApiResponse());

      const result = await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/" },
      });

      expect(mocks.get).toHaveBeenCalledWith(
        `/product/by-id/public?store_id=${STORE_ID}&product_id=999`
      );
      expect(bodiesFor("/persistencia")).toEqual([
        {
          store_id: STORE_ID,
          url: state.location.url,
          email: EMAIL,
          guid: GUID,
          productId: "999",
          productName: "Zapatilla Roja",
          price: 15000,
          brand: "Nike",
          category: "Running",
          imageUrl: "https://cdn.example.com/zapatilla.jpg",
          productUrl: state.location.url,
          event_type: "ProductView",
        },
      ]);
      expect(bodiesFor("/tracking/capture")).toEqual([
        {
          eventType: "product_view",
          store_id: STORE_ID_STR,
          guid: GUID,
          product: {
            id: "999",
            title: "Zapatilla Roja",
            image: "https://cdn.example.com/zapatilla.jpg",
            url: state.location.url,
            brand: "Nike",
            categoryCode: "11",
            price: "15000",
          },
        },
      ]);
      expect(bodiesFor("/metricas")).toEqual([
        expect.objectContaining({
          store_id: STORE_ID,
          action: "carouselclic",
          url: state.location.url,
          session: "shelf-1",
          guidcartnumber: GUID,
          shelfId: "shelf-1",
          eventType: "shelfBDW",
          productData: {
            productId: "999",
            productName: "Zapatilla Roja",
          },
        }),
      ]);
      expect(postCalls().map((call) => call.endpoint)).toEqual([
        "/persistencia",
        "/tracking/capture",
        "/metricas",
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("handles a product without categories using empty category values", async () => {
      const state = makeProductState();
      mocks.get.mockResolvedValueOnce(productApiResponse([]));

      const result = await runFlow({
        state,
        seed: { lastUrl: state.location.url },
      });

      expect(mocks.get).toHaveBeenCalledWith(
        `/product/by-id/public?store_id=${STORE_ID}&product_id=999`
      );
      const persistence = bodiesFor("/persistencia");
      expect(persistence).toEqual([
        expect.objectContaining({
          event_type: "ProductView",
          productId: "999",
        }),
      ]);
      expect(persistence[0].category).toBeUndefined();

      expect(bodiesFor("/tracking/capture")).toEqual([
        expect.objectContaining({
          eventType: "product_view",
          product: expect.objectContaining({
            id: "999",
            categoryCode: "",
          }),
        }),
      ]);
      expect(bodiesFor("/metricas")).toHaveLength(0);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("falls back to URL query params when location.queries is empty", async () => {
      const url =
        "https://tienda.com/productos/zapatilla?productId=999&shelfId=shelf-2&type=nat";
      const state = makeProductState({
        url,
        queries: {},
        productCategories: [],
      });
      mocks.get.mockResolvedValueOnce(productApiResponse([]));

      await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/" },
      });

      expect(bodiesFor("/metricas")).toEqual([
        expect.objectContaining({
          session: "shelf-2",
          shelfId: "shelf-2",
          eventType: "shelfNAT",
          productData: expect.objectContaining({
            productId: "999",
          }),
        }),
      ]);
    });

    it("catches HTTP errors from fetchProductByIdv2 without escaping or persisting", async () => {
      mocks.get.mockRejectedValueOnce(
        new Error("API error: 503 Service Unavailable")
      );
      const state = makeProductState();

      const result = await runFlow({ state });

      expect(mocks.get).toHaveBeenCalledTimes(1);
      expect(mocks.post).not.toHaveBeenCalled();
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("continues product_view when fetchProductByIdv2 returns an empty response", async () => {
      mocks.get.mockResolvedValueOnce(undefined);
      const state = makeProductState();

      const result = await runFlow({ state });

      expect(bodiesFor("/persistencia")).toEqual([
        expect.objectContaining({
          event_type: "ProductView",
          productId: "999",
          category: undefined,
        }),
      ]);
      expect(bodiesFor("/tracking/capture")).toEqual([
        expect.objectContaining({
          eventType: "product_view",
          product: expect.objectContaining({
            id: "999",
            categoryCode: "",
            price: "15000",
          }),
        }),
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("keeps product_view when the product has no variants", async () => {
      mocks.get.mockResolvedValueOnce(productApiResponse());
      const state = makeProductState({ variants: [] });

      const result = await runFlow({ state });

      expect(bodiesFor("/persistencia")).toEqual([
        expect.objectContaining({
          event_type: "ProductView",
          productId: "999",
          price: null,
          category: "Running",
        }),
      ]);
      expect(bodiesFor("/tracking/capture")).toEqual([
        expect.objectContaining({
          eventType: "product_view",
          product: expect.objectContaining({
            id: "999",
            categoryCode: "11",
            price: "",
          }),
        }),
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("isolates persistence errors and still captures product_view and metrics", async () => {
      mocks.post.mockRejectedValueOnce(
        new Error("API error: 500 Internal Server Error")
      );
      mocks.get.mockResolvedValueOnce(productApiResponse());
      const state = makeProductState();

      const result = await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/" },
      });

      expect(bodiesFor("/persistencia")).toHaveLength(1);
      expect(bodiesFor("/tracking/capture")).toEqual([
        expect.objectContaining({
          eventType: "product_view",
          product: expect.objectContaining({ id: "999" }),
        }),
      ]);
      expect(bodiesFor("/metricas")).toEqual([
        expect.objectContaining({
          action: "carouselclic",
          productData: expect.objectContaining({ productId: "999" }),
        }),
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(
        state.location.url
      );
      expect(mocks.renderError).not.toHaveBeenCalled();
    });
  });

  describe("search", () => {
    it("renders 'search' slots and persists search_results when products exist", async () => {
      const url = "https://tienda.com/search?q=remera";
      const state = createState({
        url,
        queries: { q: "remera" },
        page: {
          type: "search",
          data: { products: [{ id: 1 }, { id: 2 }] },
        },
      });

      const result = await runFlow({
        state,
        seed: { lastUrl: "https://tienda.com/" },
      });

      expect(mocks.renderSlotTypeModal).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "search",
        expect.objectContaining({ searchTerm: "remera" }),
        GUID,
        result.storage
      );
      expect(mocks.renderAllSlots).toHaveBeenCalledTimes(1);
      expect(mocks.renderAllSlots).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "search",
        expect.objectContaining({ searchTerm: "remera" }),
        GUID
      );
      expect(mocks.get).not.toHaveBeenCalled();
      expect(bodiesFor("/persistencia")).toEqual([
        {
          store_id: STORE_ID,
          url,
          email: EMAIL,
          guid: GUID,
          query: "remera",
          results: 2,
          event_type: "SearchResults",
        },
      ]);
      expect(bodiesFor("/tracking/capture")).toHaveLength(0);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(url);
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("renders 'no-search' slots and persists search_empty when there are no products", async () => {
      const url = "https://tienda.com/search?q=inexistente";
      const state = createState({
        url,
        queries: { q: "inexistente" },
        page: {
          type: "search",
          data: { products: [] },
        },
      });

      const result = await runFlow({ state });

      expect(mocks.renderAllSlots).toHaveBeenCalledTimes(1);
      expect(mocks.renderAllSlots).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "no-search",
        expect.objectContaining({ searchTerm: "inexistente" }),
        GUID
      );
      const persistence = bodiesFor("/persistencia");
      expect(persistence).toEqual([
        {
          store_id: STORE_ID,
          url,
          email: EMAIL,
          guid: GUID,
          query: "inexistente",
          event_type: "SearchEmpty",
        },
      ]);
      expect(persistence[0]).not.toHaveProperty("results");
      expect(bodiesFor("/tracking/capture")).toHaveLength(0);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(url);
      expect(mocks.renderError).not.toHaveBeenCalled();
    });

    it("renders and persists using the URL ?q= fallback when location.queries is undefined", async () => {
      const url = "https://tienda.com/search?q=remera";
      const state = createState({
        url,
        queries: undefined,
        page: {
          type: "search",
          data: { products: [{ id: 1 }] },
        },
      });

      const result = await runFlow({ state });

      expect(mocks.renderAllSlots).toHaveBeenCalledTimes(1);
      expect(mocks.renderAllSlots).toHaveBeenCalledWith(
        result.nube,
        STORE_ID_STR,
        "search",
        expect.any(Object),
        GUID
      );
      expect(bodiesFor("/persistencia")).toEqual([
        {
          store_id: STORE_ID,
          url,
          email: EMAIL,
          guid: GUID,
          query: "remera",
          results: 1,
          event_type: "SearchResults",
        },
      ]);
      expect(result.spies.updatelastUrl).toHaveBeenCalledWith(url);
      expect(mocks.renderError).not.toHaveBeenCalled();
    });
  });
});
