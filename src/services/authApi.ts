import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { AUTH_ENDPOINTS } from "./authConfig";

export interface CustomerSession {
  userId: string;
  email: string;
  roles: string[];
}

export function isValidCustomerSession(
  value: unknown,
): value is CustomerSession {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CustomerSession>;
  return (
    typeof candidate.userId === "string" &&
    candidate.userId.trim().length > 0 &&
    typeof candidate.email === "string" &&
    candidate.email.trim().length > 0 &&
    Array.isArray(candidate.roles) &&
    candidate.roles.every((role) => typeof role === "string")
  );
}

/**
 * Authoritative frontend customer session API backed by same-origin cookies
 * (GET /api/me). No frontend JWTs or bearer headers are used.
 */
export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "",
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      return headers;
    },
  }),
  tagTypes: ["Session"],
  endpoints: (builder) => ({
    getMe: builder.query<CustomerSession, void>({
      query: () => ({
        url: AUTH_ENDPOINTS.me,
        method: "GET",
      }),
      providesTags: ["Session"],
    }),
  }),
});

export const { useGetMeQuery, useLazyGetMeQuery } = authApi;
