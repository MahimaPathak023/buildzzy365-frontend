# Buildzzy365 — Phase 2 Backend Requirements & Reconciliation Guide

This document tracks the **draft frontend contracts** implemented in Phase 2 so backend engineers can reconcile them against the final Spring Boot DTOs before production integration.

> **Important:** The frontend never enforces security or ownership on its own. All authentication, authorization, ownership checks, public visibility filtering, and price calculations must be enforced server-side.

## 1. Authentication & Session Contract

- Same-origin reverse proxy paths: `/auth/*`, `/oauth2/*`, `/api/me` → `auth-service` (`:8081` in dev).
- Browser requests to `/order-api/*` send `credentials: "include"` so Spring Security receives the `HttpOnly`, `Secure`, `SameSite=Lax` session cookie.
- No JWTs, bearer headers, or refresh tokens are stored in browser storage.
- `GET /api/me` returns `{ userId, email, roles }` (`200`), `401` (anonymous/expired), or `403` (authenticated with no active local profile).

## 2. Draft Checkout Request DTO (`POST /order-api/api/orders`)

**Critical change from Phase 1:** The frontend **no longer sends `customerId`**. The order service must derive customer identity strictly from the authenticated server-side security context (session/principal).

```json
{
  "items": [
    {
      "supplierProductId": 5001,
      "quantity": 2
    }
  ],
  "deliveryAddressId": "optional-saved-address-id",
  "deliveryCity": "Bangalore",
  "deliveryAddress": "Plot #12, 3rd Cross, Koramangala, Bangalore - 560034",
  "paymentMethod": "COD",
  "expectedPrices": {
    "5001": 400
  }
}
```

### Reconciliation Items
- Confirm whether `supplierProductId` will remain a `number` or migrate to a UUID/string.
- Confirm whether saved addresses (`deliveryAddressId`) will replace inline `deliveryCity` + `deliveryAddress` fields.
- Confirm supported `paymentMethod` enum values (MVP currently uses `"COD"`).
- Confirm whether `expectedPrices` (optimistic concurrency check for `PRICE_CHANGED`) will be supported on the backend.
- **No automatic client retry:** The frontend disables automatic retries on `POST /orders`. Consider adding an optional `Idempotency-Key` header in a future phase.

## 3. Authoritative Checkout / Order Response DTO

The frontend treats backend-calculated amounts as authoritative and displays local cart numbers strictly as estimates.

```json
{
  "orderId": "BZ-1001",
  "status": "CONFIRMED",
  "subtotalAmount": 800,
  "freightAmount": 250,
  "taxAmount": 144,
  "totalAmount": 1194,
  "currency": "INR",
  "pricingCalculatedByBackend": true,
  "paymentMethod": "COD",
  "createdAt": "2026-12-20T00:00:00.000Z",
  "message": "Order confirmed with backend-calculated pricing."
}
```

## 4. Order Ownership & Detail Retrieval (`GET /order-api/api/orders/:orderId`)

- Enforce ownership against the authenticated principal.
- Return:
  - `401` if anonymous or session expired.
  - `403` if authenticated user does not own the order.
  - `404` if the order does not exist.
- Note: A list-orders endpoint (e.g. `GET /order-api/api/orders`) is **not** assumed by the frontend yet. Once implemented, RTK Query can add it and rely on `{ type: "Order", id: "LIST" }` tag invalidation already wired in `orderApi.ts`.

## 5. Error Response Contract

```json
{
  "status": 409,
  "code": "PRICE_CHANGED",
  "message": "One or more material prices changed.",
  "validationErrors": [],
  "fieldErrors": {},
  "unavailableSupplierProductIds": [5001],
  "priceChanges": [
    {
      "supplierProductId": 5001,
      "productName": "UltraTech OPC 53 Grade Cement",
      "previousPrice": 400,
      "currentPrice": 430
    }
  ]
}
```

| HTTP Status | `code` | Frontend UX Behavior |
|---|---|---|
| `401` | `UNAUTHENTICATED` / `SESSION_EXPIRED` | Prompt to sign in again preserving `state.from`; keep cart |
| `403` | `ACCESS_DENIED` | Show Access Denied; never show cached order data |
| `404` | `NOT_FOUND` | Show Not Found state |
| `409` | `PRODUCT_UNAVAILABLE` | Show unavailable item IDs + Review Cart link; keep cart |
| `409` | `PRICE_CHANGED` | Show previous vs updated prices + Review Cart link; keep cart |
| `409` | `SUPPLIER_MISMATCH` | Show single-yard validation error; keep cart |
| `422` / `400` | `INVALID_QUANTITY` / `VALIDATION_ERROR` | Show validation messages; keep cart |
| `5xx` | `TEMPORARY_FAILURE` | Show temporary error + manual Retry button (no silent POST retry) |

## 6. Public Catalog Visibility Requirements

Anonymous users must be able to browse categories, search, filter, inspect product details, and view public supplier offers without signing in. Public catalog endpoints must **exclude**:
- Inactive categories (`active: false`)
- Unpublished/inactive products and offers (`active: false`, `published: false`)
- Offers from `SUSPENDED` / `PENDING` / `DEACTIVATED` suppliers
- Internal stock counts, GST numbers, contact names, or admin fields

## 7. Local Development Feature Flags

- `VITE_MOCK_AUTH=true` — enables MSW authentication mocks (`import.meta.env.DEV` only).
- `VITE_MOCK_COMMERCE=true` — enables MSW catalog, checkout, and order mocks (`import.meta.env.DEV` only). Kept separate so you can test mock auth against live catalog/order Spring Boot services.
