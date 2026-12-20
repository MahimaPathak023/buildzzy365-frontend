import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { SupplierBusiness, SupplierBusinessDetails, SupplierCatalogProduct, SupplierMembership, SupplierOffer, SupplierOfferInput, SupplierOnboardingApplication } from "../types/supplier";

/** Provisional paths. A selected business ID scopes a request, never authorizes it. */
export const supplierApi = createApi({
  reducerPath: "supplierApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/supplier-api/api", credentials: "include" }),
  tagTypes: ["Memberships", "Application", "Offers"],
  endpoints: (builder) => ({
    memberships: builder.query<SupplierMembership[], void>({ query: () => "/memberships", providesTags: ["Memberships"] }),
    application: builder.query<SupplierOnboardingApplication, void>({ query: () => "/applications/current", providesTags: ["Application"] }),
    saveApplication: builder.mutation<SupplierOnboardingApplication, { details: SupplierBusinessDetails; submit: boolean }>({
      query: (body) => ({ url: "/applications/current", method: "PUT", body }), invalidatesTags: ["Application", "Memberships"],
    }),
    updateBusiness: builder.mutation<SupplierBusiness, { businessId: string; details: SupplierBusinessDetails }>({
      query: ({ businessId, details }) => ({ url: `/businesses/${encodeURIComponent(businessId)}`, method: "PATCH", body: details }), invalidatesTags: ["Memberships"],
    }),
    catalog: builder.query<SupplierCatalogProduct[], string>({ query: (id) => `/businesses/${encodeURIComponent(id)}/catalog-products` }),
    offers: builder.query<SupplierOffer[], string>({ query: (id) => `/businesses/${encodeURIComponent(id)}/offers`, providesTags: ["Offers"] }),
    saveOffer: builder.mutation<SupplierOffer, { businessId: string; offerId?: string; body: SupplierOfferInput }>({
      query: ({ businessId, offerId, body }) => ({ url: `/businesses/${encodeURIComponent(businessId)}/offers${offerId ? `/${encodeURIComponent(offerId)}` : ""}`, method: offerId ? "PATCH" : "POST", body }), invalidatesTags: ["Offers"],
    }),
  }),
});
export const { useMembershipsQuery, useApplicationQuery, useSaveApplicationMutation, useUpdateBusinessMutation, useCatalogQuery, useOffersQuery, useSaveOfferMutation } = supplierApi;
