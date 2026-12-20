# Phase 3 supplier API: provisional frontend contract

These endpoints and DTOs are development mocks, not implemented backend APIs. Paths, fields, identifiers, validation, transitions and error semantics require reconciliation with the Spring Boot services. The browser uses the existing same-origin cookie session and sends no user/owner ID or token. All authorization, ownership, membership, status transitions, input validation, CSRF protection and public visibility filtering must be enforced by the backend. UI guards and mocks provide no security boundary.

## Domain

- `SupplierBusiness`: `{ id, status, businessName, shopName, contactName, phone, gstNumber, address, city, pincode, serviceArea }`; `status` is `PENDING | ACTIVE | SUSPENDED | DEACTIVATED`.
- `SupplierMembership`: `{ business: SupplierBusiness, role }`; `role` is `OWNER | MANAGER | STAFF`. Multiple memberships are supported. The UI selects the first by default or uses the `business` query parameter; this selection is never authorization proof.
- `SupplierOnboardingApplication`: `{ id, status, details, businessId: string | null, reviewNotes?: string }`; `status` is `DRAFT | SUBMITTED | UNDER_REVIEW | CHANGES_REQUESTED | APPROVED | REJECTED`. `details` contains the business fields above excluding `id` and `status`.
- `SupplierOffer`: `{ id, productId, productName, price, availabilityStatus, active }`, with availability `IN_STOCK | OUT_OF_STOCK`. Price is a positive INR amount; confirm decimal representation with the backend.

## Endpoints

All paths below are prefixed with `/supplier-api/api`, use the existing session cookie, and are provisional. Mutations need an agreed CSRF mechanism before real integration; the current supplier client does not attach a CSRF token. No backend route or proxy is configured yet.

| Method and path | Request | Success |
|---|---|---|
| `GET /memberships` | None | `200 SupplierMembership[]`, including an empty array |
| `GET /applications/current` | None | `200 SupplierOnboardingApplication`; `404 APPLICATION_NOT_FOUND` when absent |
| `PUT /applications/current` | `{ details, submit: boolean }` | `200` application; save draft or submit. Editable only in `DRAFT` or `CHANGES_REQUESTED`; otherwise `409 APPLICATION_LOCKED` |
| `PATCH /businesses/:businessId` | Business details only | `200 SupplierBusiness` |
| `GET /businesses/:businessId/catalog-products` | None | `200 { id, name, unit }[]` |
| `GET /businesses/:businessId/offers` | None | `200 SupplierOffer[]` |
| `POST /businesses/:businessId/offers` | `{ productId, price, availabilityStatus, active }` | `201 SupplierOffer` |
| `PATCH /businesses/:businessId/offers/:offerId` | Same offer body | `200 SupplierOffer` |

Management endpoints currently require an `ACTIVE` business and `OWNER` or `MANAGER` membership; `STAFF` can view the dashboard but cannot use management endpoints. Backend must verify membership on every request and ensure each offer belongs to that business; never trust a supplied ID. Return `401` for an absent/expired session, `403` for denied access, `422` for invalid input, and `409` for duplicate product offers or locked applications. The mock currently returns `409 OFFER_CONFLICT` for an unknown offer as well; reconcile this with the backend's preferred `404` policy. Error shape is `{ status, code, message }`.

The MVP's `applications/current` is one current application per principal; a future multiple-application API and business association must be designed before one user can onboard several businesses. A membership may already exist for multiple businesses. Approval, membership assignment, verification, and the creation or activation of a business are backend responsibilities; no approval action is exposed in the frontend.

## Development

Set `VITE_MOCK_SUPPLIER=true` in a local Vite development environment. It operates independently of commerce mocks and calls `/api/me` for the existing session. With `VITE_MOCK_AUTH=true`, the existing seeded customer gets an active demo business. A newly registered mock customer can exercise onboarding. Supplier mock data is in memory and resets on a page reload; it is isolated from public catalog and order mock data, so offers do not appear in customer shopping. The mock's fixed catalog is only a fixture. Neither mock mode is available in production builds.

Before production, reconcile the session/CSRF setup, data types and validation (including GST), application lifecycle and persistence, membership and multi-business onboarding, authorization, catalog integration, offer publication, pagination, error semantics, and deployment/proxy routing. Ensure customer catalog visibility derives from backend-approved active businesses and published offers. Real uploads, payments, and admin approval UI are outside this phase.
