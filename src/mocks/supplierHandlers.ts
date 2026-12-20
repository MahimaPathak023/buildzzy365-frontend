import { http, HttpResponse } from "msw";
import type { SupplierBusinessDetails, SupplierOfferInput } from "../types/supplier";
import { mockSupplierStore, supplierCatalog } from "./mockSupplierStore";

const base = "/supplier-api/api";
const error = (status: number, code: string, message: string) => HttpResponse.json({ status, code, message }, { status });
async function identity() {
  const response = await fetch("/api/me", { credentials: "include" });
  if (!response.ok) return { status: response.status, userId: null };
  const body = await response.json() as { userId?: unknown };
  return { status: typeof body.userId === "string" ? 200 : 503, userId: typeof body.userId === "string" ? body.userId : null };
}
async function authorize(businessId?: string) {
  const session = await identity();
  if (!session.userId) return { response: error(session.status, session.status === 401 ? "UNAUTHENTICATED" : "SESSION_UNAVAILABLE", "Unable to access supplier account."), userId: null };
  if (businessId && !mockSupplierStore.canManage(session.userId, businessId)) return { response: error(403, "FORBIDDEN", "You cannot manage this business."), userId: null };
  return { response: null, userId: session.userId };
}
function validDetails(value: SupplierBusinessDetails) {
  return value && [value.businessName, value.shopName, value.contactName, value.phone, value.address, value.city, value.pincode, value.serviceArea].every((v) => typeof v === "string" && v.trim().length > 0) && /^[1-9]\d{5}$/.test(value.pincode) && typeof value.gstNumber === "string";
}
function validOffer(value: SupplierOfferInput) {
  return value && Number.isInteger(value.productId) && Number.isFinite(value.price) && value.price > 0 && ["IN_STOCK", "OUT_OF_STOCK"].includes(value.availabilityStatus) && typeof value.active === "boolean";
}
function cleanDetails(value: SupplierBusinessDetails): SupplierBusinessDetails {
  const { businessName, shopName, contactName, phone, gstNumber, address, city, pincode, serviceArea } = value;
  return { businessName, shopName, contactName, phone, gstNumber, address, city, pincode, serviceArea };
}
export const supplierHandlers = [
  http.get(`${base}/memberships`, async () => { const a = await authorize(); return a.response ?? HttpResponse.json(mockSupplierStore.listMemberships(a.userId!)); }),
  http.get(`${base}/applications/current`, async () => { const a = await authorize(); if (a.response) return a.response; const app = mockSupplierStore.application(a.userId!); return app ? HttpResponse.json(app) : error(404, "APPLICATION_NOT_FOUND", "No application found."); }),
  http.put(`${base}/applications/current`, async ({ request }) => {
    const a = await authorize(); if (a.response) return a.response;
    const body = await request.json().catch(() => null) as { details: SupplierBusinessDetails; submit: boolean } | null;
    if (!body || !validDetails(body.details) || typeof body.submit !== "boolean") return error(422, "VALIDATION_ERROR", "Please complete the required business details.");
    const app = mockSupplierStore.saveApplication(a.userId!, cleanDetails(body.details), body.submit);
    return app ? HttpResponse.json(app) : error(409, "APPLICATION_LOCKED", "This application cannot be edited.");
  }),
  http.patch(`${base}/businesses/:businessId`, async ({ params, request }) => {
    const id = String(params.businessId); const a = await authorize(id); if (a.response) return a.response;
    const details = await request.json().catch(() => null) as SupplierBusinessDetails;
    return validDetails(details) ? HttpResponse.json(mockSupplierStore.updateBusiness(id, cleanDetails(details))) : error(422, "VALIDATION_ERROR", "Please complete the required business details.");
  }),
  http.get(`${base}/businesses/:businessId/catalog-products`, async ({ params }) => { const a = await authorize(String(params.businessId)); return a.response ?? HttpResponse.json(supplierCatalog); }),
  http.get(`${base}/businesses/:businessId/offers`, async ({ params }) => { const id = String(params.businessId); const a = await authorize(id); return a.response ?? HttpResponse.json(mockSupplierStore.listOffers(id)); }),
  ...(["post", "patch"] as const).map((method) => http[method](`${base}/businesses/:businessId/offers${method === "patch" ? "/:offerId" : ""}`, async ({ params, request }) => {
    const id = String(params.businessId); const a = await authorize(id); if (a.response) return a.response;
    const body = await request.json().catch(() => null) as SupplierOfferInput;
    if (!validOffer(body)) return error(422, "VALIDATION_ERROR", "Enter a valid product and price.");
    const offer = mockSupplierStore.saveOffer(id, body, params.offerId ? String(params.offerId) : undefined);
    return offer ? HttpResponse.json(offer, { status: method === "post" ? 201 : 200 }) : error(409, "OFFER_CONFLICT", "Offer not found or product already listed.");
  })),
];
