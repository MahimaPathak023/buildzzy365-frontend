/**
 * Types that mirror currently exposed Java API contracts plus clearly marked
 * Phase 2 DRAFT checkout/error contracts pending backend DTO reconciliation.
 */

export type Instant = string;
export type Decimal = number;

export type AvailabilityStatus = "IN_STOCK" | "OUT_OF_STOCK";
export type SupplierStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "DEACTIVATED";
export type PaymentMethod = "COD";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "IN_TRANSIT"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "FAILED"
  | "REFUNDED"
  | "COMPLETED";

/** Authenticated customer contract returned by GET /api/me. */
export interface CurrentCustomer {
  userId: string;
  email: string;
  roles: string[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface PageQuery {
  page?: number;
  size?: number;
  sort?: string | string[];
}

export type NormalizedApiErrorKind =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "PRODUCT_UNAVAILABLE"
  | "PRICE_CHANGED"
  | "SUPPLIER_MISMATCH"
  | "INVALID_QUANTITY"
  | "VALIDATION"
  | "CONFLICT"
  | "SERVER"
  | "NETWORK"
  | "UNKNOWN";

export interface PriceChangeDetail {
  supplierProductId: number | string;
  productName?: string;
  previousPrice?: Decimal;
  currentPrice: Decimal;
}

export interface ApiError {
  timestamp?: Instant;
  status: number;
  error?: string;
  code?: string;
  message: string;
  path?: string;
  validationErrors?: string[] | null;
  fieldErrors?: Record<string, string> | null;
  unavailableSupplierProductIds?: Array<number | string> | null;
  priceChanges?: PriceChangeDetail[] | null;
}

export interface NormalizedApiError {
  kind: NormalizedApiErrorKind;
  status: number | null;
  code?: string;
  message: string;
  validationErrors: string[];
  fieldErrors: Record<string, string>;
  unavailableSupplierProductIds: Array<number | string>;
  priceChanges: PriceChangeDetail[];
  isRetryable: boolean;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: Instant;
  updatedAt: Instant;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export interface UpdateCategoryRequest extends CreateCategoryRequest {
  active?: boolean;
}

export interface ProductSpecificationsDto {
  standard?: string;
  grade?: string;
  packaging?: string;
  compressiveStrength?: string;
  settingTime?: string;
  dimensions?: string;
  unitWeightKg?: Decimal | null;
  weightKg?: Decimal | null;
  weight?: Decimal | string | null;
  recommendedUses?: string[];
}

export interface CatalogProduct {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  unit: string;
  categoryId: number;
  active: boolean;
  createdAt: Instant;
  updatedAt: Instant;
  unitWeightKg?: Decimal | null;
  weightKg?: Decimal | null;
  weight?: Decimal | string | null;
  specifications?: ProductSpecificationsDto | null;
}

export interface CreateProductRequest {
  sku: string;
  name: string;
  description?: string;
  unit: string;
  categoryId: number;
}

export interface UpdateProductRequest {
  name: string;
  description?: string;
  unit: string;
  categoryId: number;
  active?: boolean;
}

export interface ProductSearchQuery extends PageQuery {
  search?: string;
  categoryId?: number;
  includeInactive?: boolean;
}

export interface Supplier {
  id: number;
  businessName: string;
  contactName: string;
  phone: string;
  gstNumber: string;
  shopName: string;
  address: string;
  city: string;
  serviceArea: string;
  adminVerified: boolean;
  status: SupplierStatus;
  createdAt: Instant;
  updatedAt: Instant;
}

/**
 * Public-safe supplier projection intended for anonymous marketplace browsing.
 * Excludes admin/internal fields (gstNumber, contactName, status internals).
 */
export interface PublicSupplierSummary {
  id: number;
  shopName: string;
  city: string;
  serviceArea: string;
  adminVerified: boolean;
}

export interface CreateSupplierRequest {
  businessName: string;
  contactName: string;
  phone: string;
  gstNumber: string;
  shopName: string;
  address: string;
  city: string;
  serviceArea: string;
}

export interface SupplierListQuery extends PageQuery {
  status?: SupplierStatus;
}

export interface VerifySupplierRequest {
  approved: boolean;
  remarks?: string;
}

export interface UpdateSupplierStatusRequest {
  status: SupplierStatus;
}

export interface SupplierProduct {
  id: number;
  supplierId: number;
  productId: number;
  productName: string;
  supplierName: string;
  price: Decimal;
  availabilityStatus: AvailabilityStatus;
  active: boolean;
  createdAt: Instant;
  updatedAt: Instant;
}

export interface CreateSupplierProductRequest {
  productId: number;
  price: Decimal;
  availabilityStatus: AvailabilityStatus;
}

export interface UpdateSupplierProductRequest {
  price: Decimal;
  availabilityStatus: AvailabilityStatus;
  active?: boolean;
}

export interface SupplierOffer {
  supplierProductId: number;
  supplierId: number;
  supplierName: string;
  price: Decimal;
  availabilityStatus: AvailabilityStatus;
}

export interface ProductSupplierList {
  productId: number;
  productName: string;
  unit: string;
  suppliers: SupplierOffer[];
}

export interface CheckoutItemRequest {
  supplierProductId: number;
  quantity: number;
}

/**
 * DRAFT Phase 2 checkout request contract.
 * Intentionally omits customerId: the backend MUST derive customer identity
 * from the authenticated server-side security context.
 * Reconcile deliveryAddressId vs inline delivery fields with real Spring Boot DTOs
 * before production rollout.
 */
export interface CheckoutRequest {
  items: CheckoutItemRequest[];
  deliveryAddressId?: string;
  deliveryCity: string;
  deliveryAddress: string;
  paymentMethod?: PaymentMethod;
  /** Optional optimistic price check values so backend can report PRICE_CHANGED. */
  expectedPrices?: Record<string, Decimal>;
}

/**
 * Alias retained for backward compatibility with existing orderApi imports.
 * customerId has been removed from browser-supplied payloads.
 */
export type CreateOrderRequest = CheckoutRequest;

export interface CheckoutPriceBreakdown {
  subtotalAmount: Decimal;
  freightAmount: Decimal;
  taxAmount: Decimal;
  totalAmount: Decimal;
  currency: "INR";
}

export interface CheckoutResponse {
  orderId: string;
  status: OrderStatus;
  totalAmount: Decimal;
  subtotalAmount?: Decimal;
  freightAmount?: Decimal;
  taxAmount?: Decimal;
  currency?: "INR";
  pricingCalculatedByBackend?: boolean;
  paymentMethod?: PaymentMethod;
  createdAt: Instant;
  message: string;
}

export type CreateOrderResponse = CheckoutResponse;

export interface OrderItemResponse {
  supplierProductId: number;
  productName?: string;
  unit?: string;
  unitPrice?: Decimal;
  price?: Decimal;
  lineTotal?: Decimal;
  quantity: number;
}

export interface OrderDetailsResponse extends CheckoutResponse {
  deliveryCity?: string;
  deliveryAddress?: string;
  supplierId?: number;
  supplierName?: string;
  updatedAt?: Instant;
  estimatedDelivery?: string;
  items?: OrderItemResponse[];
}
