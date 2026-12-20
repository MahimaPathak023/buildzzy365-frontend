import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import App from "../../../App";
import { createAppStore } from "../../../app/store";
import { NotificationProvider } from "../../../components/common/NotificationProvider";
import { server } from "../../../mocks/server";
import { supplierHandlers } from "../../../mocks/supplierHandlers";
import { catalogHandlers } from "../../../mocks/catalogHandlers";
import { mockSupplierStore } from "../../../mocks/mockSupplierStore";
import { mockAuthStore, SEEDED_CUSTOMER } from "../../../mocks/mockAuthStore";
import { isMockSupplierEnabled } from "../../../services/authConfig";

const details = { businessName: "Test Materials", shopName: "Test Yard", contactName: "Owner", phone: "9876543210", gstNumber: "", address: "12 Main Road", city: "Bangalore", pincode: "560034", serviceArea: "Bangalore" };
function renderAt(route: string) {
  return render(<Provider store={createAppStore()}><NotificationProvider><MemoryRouter initialEntries={[route]}><App /></MemoryRouter></NotificationProvider></Provider>);
}
function signIn() { mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password); }
const base = "/supplier-api/api";

describe("supplier onboarding and management", () => {
  beforeEach(() => { vi.stubEnv("VITE_MOCK_AUTH", "true"); server.use(...supplierHandlers, ...catalogHandlers); mockSupplierStore.reset(); });
  afterEach(() => { vi.unstubAllEnvs(); mockSupplierStore.reset(); });

  it("redirects anonymous suppliers to the existing sign-in", async () => {
    renderAt("/supplier/onboarding");
    expect(await screen.findByRole("heading", { name: /sign in to your customer account/i })).toBeInTheDocument();
  });
  it("shows onboarding for a missing application and submits it", async () => {
    signIn(); const user = userEvent.setup(); renderAt("/supplier/onboarding");
    for (const [label, value] of [["Business name", details.businessName], ["Shop name", details.shopName], ["Contact name", details.contactName], ["Phone", details.phone], ["Business address", details.address], ["City", details.city], ["PIN code", details.pincode], ["Service area", details.serviceArea]]) await user.type(await screen.findByLabelText(label), value);
    await user.click(screen.getByRole("button", { name: "Submit application" }));
    expect(await screen.findByText(/application status: submitted/i)).toBeInTheDocument();
  });
  it.each(["PENDING", "SUSPENDED", "DEACTIVATED"] as const)("blocks management for %s businesses", async (status) => {
    signIn(); mockSupplierStore.seed(SEEDED_CUSTOMER.userId, details, status); renderAt("/supplier/offers/new");
    expect(await screen.findByRole("alert")).toHaveTextContent(/management is unavailable/i);
    expect(screen.queryByRole("button", { name: /save offer/i })).not.toBeInTheDocument();
  });
  it("blocks staff management, while allowing active owners to create an offer", async () => {
    signIn(); const id = mockSupplierStore.seed(SEEDED_CUSTOMER.userId, details, "ACTIVE");
    const user = userEvent.setup(); renderAt(`/supplier/offers/new?business=${id}`);
    await user.type(await screen.findByLabelText(/price/i), "450");
    await user.click(screen.getByRole("button", { name: /save offer/i }));
    await waitFor(() => expect(mockSupplierStore.listOffers(id)).toEqual(expect.arrayContaining([expect.objectContaining({ price: 450 })])));
    expect(await screen.findByText("Your offers")).toBeInTheDocument();
    mockSupplierStore.seed("staff-user", details, "ACTIVE", "STAFF");
    server.use(http.get("/api/me", () => HttpResponse.json({ userId: "staff-user", email: "staff@example.test", roles: ["CUSTOMER"] })));
    const memberships = await fetch(`${base}/memberships`).then((r) => r.json()) as Array<{ business: { id: string } }>;
    expect((await fetch(`${base}/businesses/${memberships[0].business.id}/offers`)).status).toBe(403);
  });
  it("rejects anonymous and unrelated users even when a business ID is known", async () => {
    const id = mockSupplierStore.seed("someone-else", details, "ACTIVE");
    expect((await fetch(`${base}/businesses/${id}/offers`)).status).toBe(401);
    signIn();
    expect((await fetch(`${base}/businesses/${id}/offers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: 1, price: 100, active: true, availabilityStatus: "IN_STOCK" }) })).status).toBe(403);
    renderAt(`/supplier/offers?business=${id}`);
    expect(await screen.findByText(/business is not available to your account/i)).toBeInTheDocument();
  });
  it("updates only an owned active business and its own offer", async () => {
    signIn(); const id = mockSupplierStore.seed(SEEDED_CUSTOMER.userId, details, "ACTIVE");
    const otherId = mockSupplierStore.seed("another-user", details, "ACTIVE");
    const json = { "Content-Type": "application/json" };
    const profile = await fetch(`${base}/businesses/${id}`, { method: "PATCH", headers: json, body: JSON.stringify({ ...details, shopName: "Updated Yard", status: "SUSPENDED", id: otherId }) });
    expect(await profile.json()).toMatchObject({ id, shopName: "Updated Yard", status: "ACTIVE" });
    const created = await fetch(`${base}/businesses/${id}/offers`, { method: "POST", headers: json, body: JSON.stringify({ productId: 1, price: 300, active: true, availabilityStatus: "IN_STOCK" }) });
    const offer = await created.json() as { id: string };
    const edited = await fetch(`${base}/businesses/${id}/offers/${offer.id}`, { method: "PATCH", headers: json, body: JSON.stringify({ productId: 1, price: 350, active: false, availabilityStatus: "OUT_OF_STOCK" }) });
    expect(await edited.json()).toMatchObject({ price: 350, active: false, availabilityStatus: "OUT_OF_STOCK" });
    expect((await fetch(`${base}/businesses/${otherId}/offers/${offer.id}`, { method: "PATCH", headers: json, body: "{}" })).status).toBe(403);
  });
  it("shows supplier API 401 and 403 without displaying cached management data", async () => {
    signIn();
    server.use(http.get(`${base}/memberships`, () => HttpResponse.json({}, { status: 401 })));
    const view = renderAt("/supplier/dashboard");
    expect(await screen.findByRole("alert")).toHaveTextContent(/session has expired/i);
    view.unmount();
    server.use(http.get(`${base}/memberships`, () => HttpResponse.json({}, { status: 403 })));
    renderAt("/supplier/dashboard");
    expect(await screen.findByRole("alert")).toHaveTextContent(/access denied/i);
  });
  it("selects among memberships and never enables mocks in production", async () => {
    signIn(); mockSupplierStore.seed(SEEDED_CUSTOMER.userId, details, "ACTIVE"); mockSupplierStore.seed(SEEDED_CUSTOMER.userId, { ...details, shopName: "Second Yard" }, "SUSPENDED");
    const user = userEvent.setup(); renderAt("/supplier/dashboard");
    await user.selectOptions(await screen.findByLabelText("Business"), "business-3");
    await waitFor(() => expect(screen.getAllByText(/SUSPENDED/).length).toBeGreaterThan(0));
    expect(screen.queryByRole("link", { name: "Manage offers" })).not.toBeInTheDocument();
    expect(isMockSupplierEnabled({ DEV: false, VITE_MOCK_SUPPLIER: "true" })).toBe(false);
    expect(isMockSupplierEnabled({ DEV: true, VITE_MOCK_SUPPLIER: "true" })).toBe(true);
  });
});
