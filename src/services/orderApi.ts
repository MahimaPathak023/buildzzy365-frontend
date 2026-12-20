import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  CheckoutRequest,
  CheckoutResponse,
  OrderDetailsResponse,
} from "../types/api";
import { prepareAuthorizationHeader } from "./auth";

const orderBaseUrl = import.meta.env.VITE_ORDER_API_URL ?? "/order-api/api";

/**
 * Customer order & checkout API.
 * Uses cookie-based same-origin sessions (`credentials: "include"`).
 * Checkout POST requests are NEVER automatically retried to avoid duplicate orders.
 */
export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: fetchBaseQuery({
    baseUrl: orderBaseUrl,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      return prepareAuthorizationHeader(headers);
    },
  }),
  tagTypes: ["Order"],
  endpoints: (builder) => ({
    createOrder: builder.mutation<CheckoutResponse, CheckoutRequest>({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      extraOptions: { maxRetries: 0 },
      invalidatesTags: (result) => [
        { type: "Order", id: "LIST" },
        ...(result?.orderId ? [{ type: "Order" as const, id: result.orderId }] : []),
      ],
    }),
    getOrder: builder.query<OrderDetailsResponse, string>({
      query: (orderId) => `/orders/${encodeURIComponent(orderId)}`,
      providesTags: (_result, _error, orderId) => [{ type: "Order", id: orderId }],
    }),
  }),
});

export const {
  useCreateOrderMutation,
  useGetOrderQuery,
  useLazyGetOrderQuery,
} = orderApi;
