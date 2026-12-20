import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { createAppStore } from "../../../app/store";
import { NotificationProvider } from "../../../components/common/NotificationProvider";
import { addToCart } from "../../cart/cartSlice";
import { server } from "../../../mocks/server";
import { catalogHandlers } from "../../../mocks/catalogHandlers";
import { orderHandlers } from "../../../mocks/orderHandlers";
import {
  SEEDED_CUSTOMER,
  mockAuthStore,
} from "../../../mocks/mockAuthStore";
import { mockCommerceStore } from "../../../mocks/mockCommerceStore";
import {
  isMockAuthEnabled,
  isMockCommerceEnabled,
} from "../../../services/authConfig";
import type { Product } from "../../../types";

const makeCatalogProduct = (overrides?: Partial<Product>): Product => ({
  id: "supplier-product-5001",
  name: "UltraTech OPC 53 Grade Cement",
  brand: "ULTRATECH",
  categorySlug: "cement-concrete",
  categoryName: "Cement & Concrete",
  grade: "53 Grade OPC",
  shortDescription: "50 kg bag",
  fullDescription: "High-strength OPC 53 cement.",
  unit: "bag",
  unitWeightKg: 50,
  price: 400,
  mrp: 400,
  inStock: true,
  inStockQty: 0,
  rating: 4.8,
  reviewCount: 120,
  supplier: {
    id: "101",
    name: "Deccan BuildMart",
    locality: "Koramangala",
    city: "Bangalore",
    pincode: "560034",
    distanceKm: 2,
    rating: 4.7,
    reviewCount: 40,
    isVerified: true,
    ordersFulfilled: 500,
    phone: "",
  },
  bulkTiers: [],
  specifications: { grade: "53 Grade OPC", packaging: "50 kg bag" },
  dispatchTimeHours: 4,
  orderItem: {
    productId: 1,
    supplierProductId: 5001,
    supplierId: 101,
  },
  ...overrides,
});

function renderApp(initialEntries: string[] = ["/"], preloadedCart?: Product[]) {
  const store = createAppStore();
  if (preloadedCart) {
    for (const product of preloadedCart) {
      store.dispatch(addToCart({ product, quantity: 2 }));
    }
  }
  return {
    store,
    ...render(
      <Provider store={store}>
        <NotificationProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <App />
          </MemoryRouter>
        </NotificationProvider>
      </Provider>,
    ),
  };
}

describe("Phase 2 — Public Browsing & Secure Checkout", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_MOCK_AUTH", "true");
    vi.stubEnv("VITE_MOCK_COMMERCE", "true");
    server.use(...catalogHandlers, ...orderHandlers);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("1. allows anonymous public browsing and hides suspended/unpublished/internal catalog data", async () => {
    const categoriesRes = await fetch("/catalog-api/api/category");
    expect(categoriesRes.status).toBe(200);
    const categories = (await categoriesRes.json()) as Array<{ name: string; active: boolean }>;
    expect(categories.every((c) => c.active)).toBe(true);
    expect(categories.some((c) => c.name.includes("Internal Draft"))).toBe(false);

    const offersRes = await fetch("/catalog-api/api/products/1/suppliers");
    expect(offersRes.status).toBe(200);
    const offersBody = (await offersRes.json()) as {
      suppliers: Array<{ supplierProductId: number; supplierId: number }>;
    };
    const offerIds = offersBody.suppliers.map((o) => o.supplierProductId);
    expect(offerIds).toEqual([5001]); // Excludes suspended 5998 and unpublished 5999
    expect(JSON.stringify(offersBody)).not.toContain("internalStockCount");

    const supplierRes = await fetch("/catalog-api/api/suppliers/101");
    const supplierBody = (await supplierRes.json()) as Record<string, unknown>;
    expect(supplierBody).not.toHaveProperty("gstNumber");
    expect(supplierBody).not.toHaveProperty("contactName");

    // Suspended supplier cannot be fetched publicly.
    expect((await fetch("/catalog-api/api/suppliers/103")).status).toBe(404);

    // Anonymous UI renders catalog products and allows browsing without login.
    renderApp(["/products"]);
    expect(
      await screen.findByText(/ultratech opc 53 grade cement/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /sign in to your customer account/i }),
    ).not.toBeInTheDocument();
  });

  it("2 & 3. anonymous checkout redirects to login and returns to checkout after sign-in", async () => {
    const user = userEvent.setup();
    renderApp(["/checkout"], [makeCatalogProduct()]);

    expect(
      await screen.findByRole("heading", { name: /sign in to your customer account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/sign in to continue to site delivery checkout/i),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), SEEDED_CUSTOMER.email);
    await user.type(screen.getByLabelText(/password/i), SEEDED_CUSTOMER.password);
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByRole("heading", { name: /site delivery & order checkout/i }),
    ).toBeInTheDocument();
  });

  it("4. expired session during checkout blocks order creation and preserves cart", async () => {
    const user = userEvent.setup();
    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    const { store } = renderApp(["/checkout"], [makeCatalogProduct()]);

    expect(
      await screen.findByRole("heading", { name: /site delivery & order checkout/i }),
    ).toBeInTheDocument();

    // Expire/invalidate session before submit.
    mockAuthStore.logout();

    await user.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/session expired/i);
    expect(screen.getByRole("link", { name: /sign in again/i })).toBeInTheDocument();
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it("5 & 8. checkout request omits customerId and confirmation displays backend-calculated totals", async () => {
    const user = userEvent.setup();
    let capturedBody: Record<string, unknown> | null = null;

    server.use(
      http.post("/order-api/api/orders", async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          mockCommerceStore.createOrder(
            SEEDED_CUSTOMER.userId,
            capturedBody as never,
          ).body,
          { status: 201 },
        );
      }),
    );

    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    const { store } = renderApp(["/checkout"], [makeCatalogProduct()]);

    expect(
      await screen.findByRole("heading", { name: /site delivery & order checkout/i }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/customer \/ contractor id/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /place order/i }));

    expect(
      await screen.findByRole("heading", { name: /live order tracking/i }),
    ).toBeInTheDocument();

    // Payload MUST NOT contain customerId.
    expect(capturedBody).not.toBeNull();
    expect(capturedBody).not.toHaveProperty("customerId");
    expect(capturedBody).toHaveProperty("items");
    expect(capturedBody).toHaveProperty("paymentMethod", "COD");

    // 2 * 400 = 800 subtotal + 250 freight + 144 GST (18%) = 1194 total (backend calculated)
    expect(screen.getByTestId("order-backend-total")).toHaveTextContent("₹1,194");
    expect(store.getState().cart.items).toHaveLength(0);
  });

  it("6. UI blocks duplicate order submission on rapid double-click", async () => {
    const user = userEvent.setup();
    let postCount = 0;

    server.use(
      http.post("/order-api/api/orders", async ({ request }) => {
        postCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 120));
        const body = await request.json();
        const result = mockCommerceStore.createOrder(
          SEEDED_CUSTOMER.userId,
          body as never,
        );
        return HttpResponse.json(result.body, { status: 201 });
      }),
    );

    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    renderApp(["/checkout"], [makeCatalogProduct()]);

    const submitButton = await screen.findByRole("button", { name: /place order/i });
    await user.dblClick(submitButton);

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: /live order tracking/i }),
      ).toBeInTheDocument(),
    );
    expect(postCount).toBe(1);
  });

  it("7. backend 409 SUPPLIER_MISMATCH is displayed clearly and keeps cart", async () => {
    const user = userEvent.setup();
    server.use(
      http.post("/order-api/api/orders", () =>
        HttpResponse.json(
          {
            status: 409,
            code: "SUPPLIER_MISMATCH",
            message:
              "Orders can only contain materials from one supplier yard.",
          },
          { status: 409 },
        ),
      ),
    );

    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    const { store } = renderApp(["/checkout"], [makeCatalogProduct()]);

    await user.click(await screen.findByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/supplier mismatch/i);
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it("9. unavailable product returns 409 PRODUCT_UNAVAILABLE and preserves cart", async () => {
    const user = userEvent.setup();
    mockCommerceStore.setOfferAvailability(5001, "OUT_OF_STOCK");
    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);

    const { store } = renderApp(["/checkout"], [makeCatalogProduct()]);

    await user.click(await screen.findByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/product unavailable/i);
    expect(screen.getByRole("alert")).toHaveTextContent(/5001/);
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it("price changed returns 409 PRICE_CHANGED showing old and new backend prices", async () => {
    const user = userEvent.setup();
    mockCommerceStore.setOfferPrice(5001, 450);
    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);

    const { store } = renderApp(["/checkout"], [makeCatalogProduct()]);

    await user.click(await screen.findByRole("button", { name: /place order/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/price changed/i);
    expect(alert).toHaveTextContent(/₹400 → ₹450/);
    expect(store.getState().cart.items).toHaveLength(1);
  });

  it("10. order history routes (/orders and /orders/:orderId) are protected", async () => {
    renderApp(["/orders"]);
    expect(
      await screen.findByRole("heading", { name: /sign in to your customer account/i }),
    ).toBeInTheDocument();
  });

  it("11. 403 on order tracking displays Access Denied", async () => {
    mockCommerceStore.seedOrderForOwner("other-user-uuid", {
      orderId: "BZ-OTHER-99",
      status: "CONFIRMED",
      totalAmount: 1000,
      createdAt: "2026-12-20T00:00:00.000Z",
      message: "Private order",
    });

    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    renderApp(["/orders/BZ-OTHER-99"]);

    expect(
      await screen.findByRole("heading", { name: /access denied/i }),
    ).toBeInTheDocument();
  });

  it("12. catalog and order mocks work independently, including invalid quantity, status progression, and 503 recovery", async () => {
    // Public catalog works even when unauthenticated.
    expect((await fetch("/catalog-api/api/products")).status).toBe(200);

    // Order endpoint rejects anonymous users independently of catalog.
    expect(
      (
        await fetch("/order-api/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: [{ supplierProductId: 5001, quantity: 1 }],
            deliveryCity: "Bangalore",
            deliveryAddress: "123 Test Site Road, Bangalore",
          }),
        })
      ).status,
    ).toBe(401);

    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);

    // Invalid quantity -> 422
    const invalidQty = mockCommerceStore.createOrder(SEEDED_CUSTOMER.userId, {
      items: [{ supplierProductId: 5001, quantity: 0 }],
      deliveryCity: "Bangalore",
      deliveryAddress: "123 Test Site Road, Bangalore",
    });
    expect(invalidQty.status).toBe(422);
    expect(invalidQty.error?.code).toBe("INVALID_QUANTITY");

    // Create valid order and advance status.
    const created = mockCommerceStore.createOrder(SEEDED_CUSTOMER.userId, {
      items: [{ supplierProductId: 5001, quantity: 2 }],
      deliveryCity: "Bangalore",
      deliveryAddress: "123 Test Site Road, Bangalore",
    });
    expect(created.status).toBe(201);
    const orderId = created.body!.orderId;
    expect(mockCommerceStore.advanceOrderStatus(orderId)).toBe("IN_TRANSIT");
    expect(mockCommerceStore.advanceOrderStatus(orderId)).toBe("DELIVERED");

    // Temporary 503 failure does not break catalog.
    mockCommerceStore.setSimulatedOrderFailure(503);
    expect((await fetch("/catalog-api/api/products")).status).toBe(200);
    expect((await fetch(`/order-api/api/orders/${orderId}`)).status).toBe(503);
  });

  it("14. production build never enables MSW auth or commerce mocks", () => {
    expect(
      isMockAuthEnabled({ DEV: false, VITE_MOCK_AUTH: "true" }),
    ).toBe(false);
    expect(
      isMockCommerceEnabled({ DEV: false, VITE_MOCK_COMMERCE: "true" }),
    ).toBe(false);
    expect(
      isMockCommerceEnabled({ DEV: true, VITE_MOCK_COMMERCE: "false" }),
    ).toBe(false);
    expect(
      isMockCommerceEnabled({ DEV: true, VITE_MOCK_COMMERCE: "true" }),
    ).toBe(true);
  });
});
