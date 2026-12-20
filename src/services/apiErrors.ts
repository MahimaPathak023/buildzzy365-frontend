import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { ApiError, NormalizedApiError, PriceChangeDetail } from "../types/api";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isPriceChangeDetail = (value: unknown): value is PriceChangeDetail => {
  if (!isRecord(value)) return false;
  const id = value.supplierProductId;
  return (
    (typeof id === "number" || typeof id === "string") &&
    typeof value.currentPrice === "number"
  );
};

/**
 * Normalizes RTK Query / Spring Boot / MSW API errors into a predictable
 * domain structure so checkout and order screens handle 401, 403, 409, 422,
 * network failures, and 5xx responses consistently.
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (!error || typeof error !== "object") {
    return {
      kind: "UNKNOWN",
      status: null,
      message: "Something went wrong. Please try again.",
      validationErrors: [],
      fieldErrors: {},
      unavailableSupplierProductIds: [],
      priceChanges: [],
      isRetryable: true,
    };
  }

  const fetchError = error as Partial<FetchBaseQueryError>;
  const rawStatus = fetchError.status;

  if (
    rawStatus === "FETCH_ERROR" ||
    rawStatus === "TIMEOUT_ERROR" ||
    rawStatus === "PARSING_ERROR"
  ) {
    return {
      kind: "NETWORK",
      status: null,
      code: rawStatus,
      message:
        "We could not reach the server. Check your connection and try again.",
      validationErrors: [],
      fieldErrors: {},
      unavailableSupplierProductIds: [],
      priceChanges: [],
      isRetryable: true,
    };
  }

  const status = typeof rawStatus === "number" ? rawStatus : null;
  const data = isRecord(fetchError.data)
    ? (fetchError.data as Partial<ApiError>)
    : {};
  const code = typeof data.code === "string" ? data.code : undefined;

  const validationErrors = Array.isArray(data.validationErrors)
    ? data.validationErrors.filter((entry): entry is string => typeof entry === "string")
    : [];

  const fieldErrors: Record<string, string> = {};
  if (isRecord(data.fieldErrors)) {
    for (const [key, value] of Object.entries(data.fieldErrors)) {
      if (typeof value === "string") fieldErrors[key] = value;
    }
  }

  const unavailableSupplierProductIds = Array.isArray(
    data.unavailableSupplierProductIds,
  )
    ? data.unavailableSupplierProductIds.filter(
        (id): id is number | string =>
          typeof id === "number" || typeof id === "string",
      )
    : [];

  const priceChanges = Array.isArray(data.priceChanges)
    ? data.priceChanges.filter(isPriceChangeDetail)
    : [];

  const fallbackMessage =
    validationErrors.join(" ") ||
    (typeof data.message === "string" && data.message.trim() ? data.message : "");

  if (status === 401) {
    return {
      kind: "UNAUTHENTICATED",
      status,
      code: code ?? "UNAUTHENTICATED",
      message:
        fallbackMessage ||
        "Your session has expired. Please sign in again to continue.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (status === 403) {
    return {
      kind: "FORBIDDEN",
      status,
      code: code ?? "ACCESS_DENIED",
      message:
        fallbackMessage ||
        "You do not have permission to perform this action or view this resource.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (status === 404) {
    return {
      kind: "NOT_FOUND",
      status,
      code: code ?? "NOT_FOUND",
      message: fallbackMessage || "The requested record could not be found.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (code === "PRODUCT_UNAVAILABLE") {
    return {
      kind: "PRODUCT_UNAVAILABLE",
      status,
      code,
      message:
        fallbackMessage ||
        "One or more materials in your cart are currently unavailable.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (code === "PRICE_CHANGED") {
    return {
      kind: "PRICE_CHANGED",
      status,
      code,
      message:
        fallbackMessage ||
        "Material prices changed since you added them to your cart. Review the updated totals before submitting.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (code === "SUPPLIER_MISMATCH") {
    return {
      kind: "SUPPLIER_MISMATCH",
      status,
      code,
      message:
        fallbackMessage ||
        "Orders can only contain materials from a single supplier yard.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (code === "INVALID_QUANTITY") {
    return {
      kind: "INVALID_QUANTITY",
      status,
      code,
      message:
        fallbackMessage ||
        "One or more items have an invalid order quantity.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (status === 409) {
    return {
      kind: "CONFLICT",
      status,
      code: code ?? "CONFLICT",
      message:
        fallbackMessage ||
        "Order could not be completed due to a conflict with current catalog state.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (status === 422 || status === 400) {
    return {
      kind: "VALIDATION",
      status,
      code: code ?? "VALIDATION_ERROR",
      message:
        fallbackMessage ||
        "Please check your delivery details and item quantities and try again.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: false,
    };
  }

  if (status !== null && status >= 500) {
    return {
      kind: "SERVER",
      status,
      code: code ?? "SERVER_ERROR",
      message:
        fallbackMessage ||
        "The order service is temporarily unavailable. Your cart has been preserved.",
      validationErrors,
      fieldErrors,
      unavailableSupplierProductIds,
      priceChanges,
      isRetryable: true,
    };
  }

  return {
    kind: "UNKNOWN",
    status,
    code,
    message:
      fallbackMessage ||
      "We could not complete your request. Please try again.",
    validationErrors,
    fieldErrors,
    unavailableSupplierProductIds,
    priceChanges,
    isRetryable: true,
  };
}
