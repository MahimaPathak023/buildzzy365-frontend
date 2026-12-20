import type {
  AvailabilityStatus,
  CatalogProduct,
  Category,
  CheckoutRequest,
  CheckoutResponse,
  OrderDetailsResponse,
  OrderStatus,
  PageResponse,
  ProductSupplierList,
  PublicSupplierSummary,
  Supplier,
  SupplierStatus,
} from "../types/api";

export const MOCK_ORDERS_STORAGE_KEY = "buildzzy365_dev_mock_orders";

interface InternalMockSupplier extends Supplier {
  isPubliclyVisible: boolean;
}

interface InternalMockOffer {
  supplierProductId: number;
  productId: number;
  supplierId: number;
  price: number;
  availabilityStatus: AvailabilityStatus;
  active: boolean;
  published: boolean;
  internalStockCount: number; // NEVER exposed in public catalog responses
}

interface InternalMockOrder {
  ownerUserId: string;
  order: OrderDetailsResponse;
}

interface PersistedMockOrdersState {
  version: 1;
  sequence: number;
  orders: InternalMockOrder[];
}

export interface MockCommerceResult<T> {
  status: number;
  body?: T;
  error?: {
    status: number;
    code: string;
    message: string;
    validationErrors?: string[];
    unavailableSupplierProductIds?: number[];
    priceChanges?: Array<{
      supplierProductId: number;
      productName?: string;
      previousPrice?: number;
      currentPrice: number;
    }>;
  };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const nowIso = () => new Date().toISOString();

const SEED_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Cement & Concrete",
    description: "OPC, PPC and structural concrete mixes",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    name: "TMT Steel",
    description: "Fe500D and Fe550D seismic reinforcement bars",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 3,
    name: "Bricks & Blocks",
    description: "AAC blocks and kiln-fired clay bricks",
    active: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 99,
    name: "Internal Draft Category",
    description: "Should never appear in public catalog",
    active: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

const SEED_SUPPLIERS: InternalMockSupplier[] = [
  {
    id: 101,
    businessName: "Deccan BuildMart Pvt Ltd",
    contactName: "Internal Contact A",
    phone: "+91 80 4000 1101",
    gstNumber: "29INTERNALGST001Z5",
    shopName: "Deccan BuildMart",
    address: "Outer Ring Road, Bangalore",
    city: "Bangalore",
    serviceArea: "Koramangala",
    adminVerified: true,
    status: "ACTIVE",
    isPubliclyVisible: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 102,
    businessName: "Kaveri Steel Yard",
    contactName: "Internal Contact B",
    phone: "+91 80 4000 1102",
    gstNumber: "29INTERNALGST002Z5",
    shopName: "Kaveri Steel Yard",
    address: "Peenya Industrial Area, Bangalore",
    city: "Bangalore",
    serviceArea: "Peenya",
    adminVerified: true,
    status: "ACTIVE",
    isPubliclyVisible: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 103,
    businessName: "Suspended Quarry Traders",
    contactName: "Internal Contact C",
    phone: "+91 80 4000 1103",
    gstNumber: "29INTERNALGST003Z5",
    shopName: "Suspended Quarry Traders",
    address: "Restricted Address",
    city: "Bangalore",
    serviceArea: "Hidden Zone",
    adminVerified: false,
    status: "SUSPENDED" as SupplierStatus,
    isPubliclyVisible: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

const SEED_PRODUCTS: CatalogProduct[] = [
  {
    id: 1,
    sku: "ULTRATECH-OPC53",
    name: "UltraTech OPC 53 Grade Cement",
    description: "High-strength Ordinary Portland Cement for structural work.",
    unit: "bag",
    categoryId: 1,
    active: true,
    unitWeightKg: 50,
    specifications: {
      standard: "IS 269:2015",
      grade: "53 Grade OPC",
      packaging: "50 kg moisture-proof bag",
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    sku: "ACC-PPC",
    name: "ACC Gold Water Shield PPC Cement",
    description: "Water-repellent blended cement for foundations and slabs.",
    unit: "bag",
    categoryId: 1,
    active: true,
    unitWeightKg: 50,
    specifications: {
      standard: "IS 1489:2015",
      grade: "PPC",
      packaging: "50 kg bag",
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 3,
    sku: "TATA-FE550D-12MM",
    name: "Tata Tiscon 12mm Fe550D TMT Bar",
    description: "High-ductility seismic reinforcement steel bar.",
    unit: "piece",
    categoryId: 2,
    active: true,
    unitWeightKg: 10.66,
    specifications: {
      standard: "IS 1786:2008",
      grade: "Fe550D",
      dimensions: "12mm × 12m",
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 4,
    sku: "INTERNAL-UNPUBLISHED",
    name: "Unpublished Internal Draft SKU",
    description: "Must not be returned to anonymous browsers.",
    unit: "bag",
    categoryId: 1,
    active: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

function createSeedOffers(): InternalMockOffer[] {
  return [
    {
      supplierProductId: 5001,
      productId: 1,
      supplierId: 101,
      price: 400,
      availabilityStatus: "IN_STOCK",
      active: true,
      published: true,
      internalStockCount: 840,
    },
    {
      supplierProductId: 5002,
      productId: 2,
      supplierId: 101,
      price: 380,
      availabilityStatus: "IN_STOCK",
      active: true,
      published: true,
      internalStockCount: 620,
    },
    {
      supplierProductId: 5003,
      productId: 3,
      supplierId: 102,
      price: 750,
      availabilityStatus: "IN_STOCK",
      active: true,
      published: true,
      internalStockCount: 410,
    },
    // Suspended supplier offer — MUST NEVER appear publicly.
    {
      supplierProductId: 5998,
      productId: 1,
      supplierId: 103,
      price: 250,
      availabilityStatus: "IN_STOCK",
      active: true,
      published: true,
      internalStockCount: 99,
    },
    // Unpublished offer — MUST NEVER appear publicly.
    {
      supplierProductId: 5999,
      productId: 1,
      supplierId: 101,
      price: 199,
      availabilityStatus: "IN_STOCK",
      active: false,
      published: false,
      internalStockCount: 50,
    },
  ];
}

const STATUS_PROGRESSION: OrderStatus[] = [
  "CONFIRMED",
  "IN_TRANSIT",
  "DELIVERED",
];

/**
 * Development-only mock store simulating:
 * - Public catalog visibility filtering (no suspended suppliers, unpublished offers, or internal stock fields)
 * - Backend-authoritative checkout pricing (subtotal + freight + 18% GST)
 * - Server-derived order ownership from authenticated customer session
 * - Conflict (409), validation (422), unauthorized (401/403), and temporary 5xx errors
 */
export class MockCommerceStore {
  private readonly storage: StorageLike | null;
  private offers: InternalMockOffer[] = createSeedOffers();
  private simulatedOrderFailureStatus: number | null = null;
  private memoryOrders: PersistedMockOrdersState = {
    version: 1,
    sequence: 1000,
    orders: [],
  };

  constructor(storage?: StorageLike | null) {
    this.storage = storage === undefined ? getDefaultStorage() : storage;
  }

  private loadOrdersState(): PersistedMockOrdersState {
    if (!this.storage) return this.memoryOrders;
    try {
      const raw = this.storage.getItem(MOCK_ORDERS_STORAGE_KEY);
      if (!raw) return { version: 1, sequence: 1000, orders: [] };
      const parsed = JSON.parse(raw) as Partial<PersistedMockOrdersState>;
      if (
        typeof parsed.sequence === "number" &&
        Array.isArray(parsed.orders)
      ) {
        return {
          version: 1,
          sequence: parsed.sequence,
          orders: parsed.orders,
        };
      }
    } catch {
      // Fall back to empty state on malformed storage.
    }
    return { version: 1, sequence: 1000, orders: [] };
  }

  private saveOrdersState(state: PersistedMockOrdersState): void {
    this.memoryOrders = state;
    if (!this.storage) return;
    try {
      this.storage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in dev mock mode.
    }
  }

  private isSupplierPublic(supplierId: number): boolean {
    const supplier = SEED_SUPPLIERS.find((entry) => entry.id === supplierId);
    return Boolean(supplier && supplier.status === "ACTIVE" && supplier.isPubliclyVisible);
  }

  getPublicCategories(): Category[] {
    return SEED_CATEGORIES.filter((category) => category.active);
  }

  getPublicProducts(params?: {
    search?: string;
    categoryId?: number;
  }): PageResponse<CatalogProduct> {
    const search = params?.search?.trim().toLowerCase() ?? "";
    const filtered = SEED_PRODUCTS.filter((product) => {
      if (!product.active) return false;
      if (
        typeof params?.categoryId === "number" &&
        product.categoryId !== params.categoryId
      ) {
        return false;
      }
      if (search) {
        const haystack = `${product.name} ${product.description ?? ""} ${product.sku}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      // Only include products with at least one public offer from an active supplier.
      return this.offers.some(
        (offer) =>
          offer.productId === product.id &&
          offer.active &&
          offer.published &&
          offer.availabilityStatus === "IN_STOCK" &&
          this.isSupplierPublic(offer.supplierId),
      );
    });

    return {
      content: filtered,
      totalElements: filtered.length,
      totalPages: filtered.length > 0 ? 1 : 0,
      size: 20,
      number: 0,
      first: true,
      last: true,
      empty: filtered.length === 0,
    };
  }

  getPublicProductSuppliers(productId: number): ProductSupplierList | null {
    const product = SEED_PRODUCTS.find((p) => p.id === productId && p.active);
    if (!product) return null;

    const publicOffers = this.offers
      .filter(
        (offer) =>
          offer.productId === productId &&
          offer.active &&
          offer.published &&
          offer.availabilityStatus === "IN_STOCK" &&
          this.isSupplierPublic(offer.supplierId),
      )
      .map((offer) => {
        const supplier = SEED_SUPPLIERS.find((s) => s.id === offer.supplierId)!;
        // Explicitly omit internalStockCount and admin metadata.
        return {
          supplierProductId: offer.supplierProductId,
          supplierId: offer.supplierId,
          supplierName: supplier.shopName,
          price: offer.price,
          availabilityStatus: offer.availabilityStatus,
        };
      });

    return {
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      suppliers: publicOffers,
    };
  }

  getPublicSupplier(supplierId: number): PublicSupplierSummary | null {
    const supplier = SEED_SUPPLIERS.find(
      (entry) =>
        entry.id === supplierId &&
        entry.status === "ACTIVE" &&
        entry.isPubliclyVisible,
    );
    if (!supplier) return null;

    // Exclude gstNumber, contactName, phone, raw address, and internal status.
    return {
      id: supplier.id,
      shopName: supplier.shopName,
      city: supplier.city,
      serviceArea: supplier.serviceArea,
      adminVerified: supplier.adminVerified,
    };
  }

  /**
   * Simulates authenticated server-side order creation.
   * Customer ownership is taken STRICTLY from `authenticatedUserId`, ignoring
   * any browser-supplied customerId field.
   */
  createOrder(
    authenticatedUserId: string,
    payload: CheckoutRequest,
  ): MockCommerceResult<CheckoutResponse> {
    if (this.simulatedOrderFailureStatus !== null) {
      const failureStatus = this.simulatedOrderFailureStatus;
      return {
        status: failureStatus,
        error: {
          status: failureStatus,
          code: failureStatus >= 500 ? "TEMPORARY_FAILURE" : "ORDER_REJECTED",
          message:
            failureStatus >= 500
              ? "Order service is temporarily unavailable. Your cart has not been cleared."
              : "Order could not be processed.",
        },
      };
    }

    if (!payload.items || payload.items.length === 0) {
      return {
        status: 422,
        error: {
          status: 422,
          code: "VALIDATION_ERROR",
          message: "Select at least one material item before placing an order.",
          validationErrors: ["Order items cannot be empty."],
        },
      };
    }

    if (!payload.deliveryCity?.trim() || !payload.deliveryAddress?.trim()) {
      return {
        status: 422,
        error: {
          status: 422,
          code: "VALIDATION_ERROR",
          message: "Delivery city and full site address are required.",
        },
      };
    }

    const resolvedOffers: Array<{
      offer: InternalMockOffer;
      product: CatalogProduct;
      supplier: InternalMockSupplier;
      quantity: number;
    }> = [];
    const unavailableIds: number[] = [];
    const priceChanges: Array<{
      supplierProductId: number;
      productName?: string;
      previousPrice?: number;
      currentPrice: number;
    }> = [];

    for (const item of payload.items) {
      if (
        typeof item.quantity !== "number" ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return {
          status: 422,
          error: {
            status: 422,
            code: "INVALID_QUANTITY",
            message: "Each ordered item must have a positive whole-number quantity.",
            validationErrors: [
              `Invalid quantity (${String(item.quantity)}) for supplier product #${item.supplierProductId}.`,
            ],
          },
        };
      }

      const offer = this.offers.find(
        (entry) => entry.supplierProductId === item.supplierProductId,
      );
      if (
        !offer ||
        !offer.active ||
        !offer.published ||
        offer.availabilityStatus !== "IN_STOCK" ||
        !this.isSupplierPublic(offer.supplierId)
      ) {
        unavailableIds.push(item.supplierProductId);
        continue;
      }

      const product = SEED_PRODUCTS.find((p) => p.id === offer.productId);
      const supplier = SEED_SUPPLIERS.find((s) => s.id === offer.supplierId);
      if (!product || !product.active || !supplier) {
        unavailableIds.push(item.supplierProductId);
        continue;
      }

      const expectedPrice = payload.expectedPrices?.[String(offer.supplierProductId)];
      if (
        typeof expectedPrice === "number" &&
        expectedPrice !== offer.price
      ) {
        priceChanges.push({
          supplierProductId: offer.supplierProductId,
          productName: product.name,
          previousPrice: expectedPrice,
          currentPrice: offer.price,
        });
      }

      resolvedOffers.push({ offer, product, supplier, quantity: item.quantity });
    }

    if (unavailableIds.length > 0) {
      return {
        status: 409,
        error: {
          status: 409,
          code: "PRODUCT_UNAVAILABLE",
          message:
            "One or more materials in your cart are no longer available from the selected yard.",
          unavailableSupplierProductIds: unavailableIds,
        },
      };
    }

    const supplierIds = new Set(resolvedOffers.map((r) => r.offer.supplierId));
    if (supplierIds.size > 1) {
      return {
        status: 409,
        error: {
          status: 409,
          code: "SUPPLIER_MISMATCH",
          message:
            "Orders can only contain materials from one supplier yard. Remove items from other yards to continue.",
        },
      };
    }

    if (priceChanges.length > 0) {
      return {
        status: 409,
        error: {
          status: 409,
          code: "PRICE_CHANGED",
          message:
            "One or more material prices changed. Please review the updated prices before placing your order.",
          priceChanges,
        },
      };
    }

    // Backend-authoritative totals (never trusts browser-calculated totals).
    const subtotalAmount = resolvedOffers.reduce(
      (sum, entry) => sum + entry.offer.price * entry.quantity,
      0,
    );
    const freightAmount = subtotalAmount > 5000 ? 0 : 250;
    const taxAmount = Math.round(subtotalAmount * 0.18);
    const totalAmount = subtotalAmount + freightAmount + taxAmount;

    const state = this.loadOrdersState();
    state.sequence += 1;
    const orderId = `BZ-${state.sequence}`;
    const createdAt = nowIso();
    const firstSupplier = resolvedOffers[0].supplier;

    const order: OrderDetailsResponse = {
      orderId,
      status: "CONFIRMED",
      subtotalAmount,
      freightAmount,
      taxAmount,
      totalAmount,
      currency: "INR",
      pricingCalculatedByBackend: true,
      paymentMethod: payload.paymentMethod ?? "COD",
      deliveryCity: payload.deliveryCity.trim(),
      deliveryAddress: payload.deliveryAddress.trim(),
      supplierId: firstSupplier.id,
      supplierName: firstSupplier.shopName,
      createdAt,
      updatedAt: createdAt,
      message: "Order confirmed with backend-calculated pricing.",
      items: resolvedOffers.map(({ offer, product, quantity }) => ({
        supplierProductId: offer.supplierProductId,
        productName: product.name,
        unit: product.unit,
        unitPrice: offer.price,
        price: offer.price,
        lineTotal: offer.price * quantity,
        quantity,
      })),
    };

    state.orders.unshift({ ownerUserId: authenticatedUserId, order });
    this.saveOrdersState(state);

    return {
      status: 201,
      body: order,
    };
  }

  getOrder(
    authenticatedUserId: string,
    orderId: string,
  ): MockCommerceResult<OrderDetailsResponse> {
    if (this.simulatedOrderFailureStatus !== null) {
      const failureStatus = this.simulatedOrderFailureStatus;
      return {
        status: failureStatus,
        error: {
          status: failureStatus,
          code: "TEMPORARY_FAILURE",
          message: "Order service is temporarily unavailable.",
        },
      };
    }

    const state = this.loadOrdersState();
    const record = state.orders.find(
      (entry) => entry.order.orderId === orderId,
    );

    if (!record) {
      return {
        status: 404,
        error: {
          status: 404,
          code: "NOT_FOUND",
          message: `Order ${orderId} was not found.`,
        },
      };
    }

    if (record.ownerUserId !== authenticatedUserId) {
      return {
        status: 403,
        error: {
          status: 403,
          code: "ACCESS_DENIED",
          message: "You do not have permission to view this order.",
        },
      };
    }

    return { status: 200, body: record.order };
  }

  /** Test/dev helper: mutate offer availability. */
  setOfferAvailability(
    supplierProductId: number,
    availabilityStatus: AvailabilityStatus,
  ): void {
    const offer = this.offers.find(
      (entry) => entry.supplierProductId === supplierProductId,
    );
    if (offer) offer.availabilityStatus = availabilityStatus;
  }

  /** Test/dev helper: mutate server price to simulate PRICE_CHANGED. */
  setOfferPrice(supplierProductId: number, nextPrice: number): void {
    const offer = this.offers.find(
      (entry) => entry.supplierProductId === supplierProductId,
    );
    if (offer) offer.price = nextPrice;
  }

  /** Test/dev helper: simulate order status progression. */
  advanceOrderStatus(orderId: string): OrderStatus | null {
    const state = this.loadOrdersState();
    const record = state.orders.find((e) => e.order.orderId === orderId);
    if (!record) return null;
    const currentIndex = STATUS_PROGRESSION.indexOf(record.order.status);
    const nextStatus =
      currentIndex >= 0 && currentIndex < STATUS_PROGRESSION.length - 1
        ? STATUS_PROGRESSION[currentIndex + 1]
        : record.order.status;
    record.order.status = nextStatus;
    record.order.updatedAt = nowIso();
    this.saveOrdersState(state);
    return nextStatus;
  }

  /** Test/dev helper: seed an order belonging to a specific user (for 403 ownership tests). */
  seedOrderForOwner(ownerUserId: string, order: OrderDetailsResponse): void {
    const state = this.loadOrdersState();
    state.orders = state.orders.filter((e) => e.order.orderId !== order.orderId);
    state.orders.unshift({ ownerUserId, order });
    this.saveOrdersState(state);
  }

  /** Test/dev helper: simulate temporary backend failure (e.g. 503). */
  setSimulatedOrderFailure(status: number | null): void {
    this.simulatedOrderFailureStatus = status;
  }

  reset(): void {
    this.offers = createSeedOffers();
    this.simulatedOrderFailureStatus = null;
    this.memoryOrders = { version: 1, sequence: 1000, orders: [] };
    if (this.storage) {
      this.storage.removeItem(MOCK_ORDERS_STORAGE_KEY);
    }
  }
}

export const mockCommerceStore = new MockCommerceStore();
