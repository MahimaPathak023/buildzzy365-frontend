import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  Category,
  CreateCategoryRequest,
  CreateProductRequest,
  CreateSupplierProductRequest,
  CreateSupplierRequest,
  PageResponse,
  ProductSearchQuery,
  CatalogProduct,
  ProductSupplierList,
  Supplier,
  SupplierListQuery,
  SupplierProduct,
  UpdateCategoryRequest,
  UpdateProductRequest,
  UpdateSupplierProductRequest,
  UpdateSupplierStatusRequest,
  VerifySupplierRequest,
} from "../types/api";
import { prepareAuthorizationHeader } from "./auth";

const catalogBaseUrl =
  import.meta.env.VITE_CATALOG_API_URL ?? "/catalog-api/api";

export const catalogApi = createApi({
  reducerPath: "catalogApi",
  baseQuery: fetchBaseQuery({
    baseUrl: catalogBaseUrl,
    prepareHeaders: prepareAuthorizationHeader,
  }),
  tagTypes: ["Category", "Product", "Supplier", "SupplierProduct", "Marketplace"],
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => "/category",
      providesTags: (result) => [
        { type: "Category", id: "LIST" },
        ...(result?.map(({ id }) => ({ type: "Category" as const, id })) ?? []),
      ],
    }),
    getCategory: builder.query<Category, number>({
      query: (categoryId) => `/category/${categoryId}`,
      providesTags: (_result, _error, id) => [{ type: "Category", id }],
    }),
    createCategory: builder.mutation<Category, CreateCategoryRequest>({
      query: (body) => ({ url: "/category", method: "POST", body }),
      invalidatesTags: [{ type: "Category", id: "LIST" }],
    }),
    updateCategory: builder.mutation<
      Category,
      { categoryId: number; body: UpdateCategoryRequest }
    >({
      query: ({ categoryId, body }) => ({
        url: `/category/${categoryId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { categoryId }) => [
        { type: "Category", id: categoryId },
        { type: "Category", id: "LIST" },
      ],
    }),
    deleteCategory: builder.mutation<void, number>({
      query: (categoryId) => ({ url: `/category/${categoryId}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Category", id },
        { type: "Category", id: "LIST" },
      ],
    }),

    getProducts: builder.query<PageResponse<CatalogProduct>, ProductSearchQuery | void>({
      query: (params) => ({ url: "/products", params: params ?? undefined }),
      providesTags: (result) => [
        { type: "Product", id: "LIST" },
        ...(result?.content.map(({ id }) => ({ type: "Product" as const, id })) ?? []),
      ],
    }),
    getProduct: builder.query<CatalogProduct, number>({
      query: (productId) => `/products/${productId}`,
      providesTags: (_result, _error, id) => [{ type: "Product", id }],
    }),
    createProduct: builder.mutation<CatalogProduct, CreateProductRequest>({
      query: (body) => ({ url: "/products", method: "POST", body }),
      invalidatesTags: [{ type: "Product", id: "LIST" }],
    }),
    updateProduct: builder.mutation<
      CatalogProduct,
      { productId: number; body: UpdateProductRequest }
    >({
      query: ({ productId, body }) => ({
        url: `/products/${productId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
      ],
    }),
    deleteProduct: builder.mutation<void, number>({
      query: (productId) => ({ url: `/products/${productId}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Product", id },
        { type: "Product", id: "LIST" },
      ],
    }),
    getProductSuppliers: builder.query<ProductSupplierList, number>({
      query: (productId) => `/products/${productId}/suppliers`,
      providesTags: (_result, _error, productId) => [
        { type: "Marketplace", id: productId },
      ],
    }),

    getSuppliers: builder.query<PageResponse<Supplier>, SupplierListQuery | void>({
      query: (params) => ({ url: "/suppliers", params: params ?? undefined }),
      providesTags: (result) => [
        { type: "Supplier", id: "LIST" },
        ...(result?.content.map(({ id }) => ({ type: "Supplier" as const, id })) ?? []),
      ],
    }),
    getSupplier: builder.query<Supplier, number>({
      query: (supplierId) => `/suppliers/${supplierId}`,
      providesTags: (_result, _error, id) => [{ type: "Supplier", id }],
    }),
    createSupplier: builder.mutation<Supplier, CreateSupplierRequest>({
      query: (body) => ({ url: "/suppliers", method: "POST", body }),
      invalidatesTags: [{ type: "Supplier", id: "LIST" }],
    }),
    verifySupplier: builder.mutation<
      Supplier,
      { supplierId: number; body: VerifySupplierRequest }
    >({
      query: ({ supplierId, body }) => ({
        url: `/suppliers/${supplierId}/verify`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { supplierId }) => [
        { type: "Supplier", id: supplierId },
        { type: "Supplier", id: "LIST" },
      ],
    }),
    updateSupplierStatus: builder.mutation<
      Supplier,
      { supplierId: number; body: UpdateSupplierStatusRequest }
    >({
      query: ({ supplierId, body }) => ({
        url: `/suppliers/${supplierId}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { supplierId }) => [
        { type: "Supplier", id: supplierId },
        { type: "Supplier", id: "LIST" },
      ],
    }),

    getSupplierProducts: builder.query<
      PageResponse<SupplierProduct>,
      { supplierId: number; page?: number; size?: number; sort?: string | string[] }
    >({
      query: ({ supplierId, ...params }) => ({
        url: `/supplier/${supplierId}/products`,
        params,
      }),
      providesTags: (result) => [
        { type: "SupplierProduct", id: "LIST" },
        ...(result?.content.map(({ id }) => ({ type: "SupplierProduct" as const, id })) ?? []),
      ],
    }),
    getSupplierProduct: builder.query<SupplierProduct, number>({
      query: (supplierProductId) => `/supplier/products/${supplierProductId}`,
      providesTags: (_result, _error, id) => [{ type: "SupplierProduct", id }],
    }),
    createSupplierProduct: builder.mutation<
      SupplierProduct,
      { supplierId: number; body: CreateSupplierProductRequest }
    >({
      query: ({ supplierId, body }) => ({
        url: `/supplier/${supplierId}/products`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { supplierId, body }) => [
        { type: "SupplierProduct", id: "LIST" },
        { type: "Marketplace", id: body.productId },
        { type: "Supplier", id: supplierId },
      ],
    }),
    updateSupplierProduct: builder.mutation<
      SupplierProduct,
      { supplierProductId: number; body: UpdateSupplierProductRequest }
    >({
      query: ({ supplierProductId, body }) => ({
        url: `/supplier/products/${supplierProductId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { supplierProductId }) => [
        { type: "SupplierProduct", id: supplierProductId },
        { type: "SupplierProduct", id: "LIST" },
        { type: "Marketplace", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetProductSuppliersQuery,
  useLazyGetProductSuppliersQuery,
  useGetSuppliersQuery,
  useGetSupplierQuery,
  useLazyGetSupplierQuery,
  useCreateSupplierMutation,
  useVerifySupplierMutation,
  useUpdateSupplierStatusMutation,
  useGetSupplierProductsQuery,
  useGetSupplierProductQuery,
  useCreateSupplierProductMutation,
  useUpdateSupplierProductMutation,
} = catalogApi;
