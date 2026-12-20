import { http, HttpResponse } from "msw";
import type { CheckoutRequest } from "../types/api";
import { mockAuthStore, type MockAuthStore } from "./mockAuthStore";
import { mockCommerceStore, type MockCommerceStore } from "./mockCommerceStore";

/**
 * Development-only MSW handlers for authenticated checkout and order tracking.
 * Always derives customer identity from mockAuthStore.getMe() (cookie session),
 * NEVER from any browser-supplied customerId.
 */
export function createOrderHandlers(
  authStore: MockAuthStore = mockAuthStore,
  commerceStore: MockCommerceStore = mockCommerceStore,
) {
  return [
    http.post("/order-api/api/orders", async ({ request }) => {
      const session = authStore.getMe();
      if (session.status !== 200 || !session.body) {
        return HttpResponse.json(
          {
            status: session.status,
            code: session.error?.code ?? "UNAUTHENTICATED",
            message:
              session.error?.message ??
              "Please sign in before placing an order.",
          },
          { status: session.status },
        );
      }

      const payload = (await request.json().catch(() => ({}))) as CheckoutRequest;
      const result = commerceStore.createOrder(session.body.userId, payload);
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.get("/order-api/api/orders/:orderId", ({ params }) => {
      const session = authStore.getMe();
      if (session.status !== 200 || !session.body) {
        return HttpResponse.json(
          {
            status: session.status,
            code: session.error?.code ?? "UNAUTHENTICATED",
            message:
              session.error?.message ??
              "Please sign in to view order details.",
          },
          { status: session.status },
        );
      }

      const orderId = decodeURIComponent(String(params.orderId ?? ""));
      const result = commerceStore.getOrder(session.body.userId, orderId);
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),
  ];
}

export const orderHandlers = createOrderHandlers();
