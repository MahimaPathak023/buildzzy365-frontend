import { http, HttpResponse } from "msw";
import { mockCommerceStore, type MockCommerceStore } from "./mockCommerceStore";

/**
 * Development-only MSW handlers for public marketplace catalog endpoints.
 * Enforces simulated public visibility filtering (no suspended suppliers,
 * unpublished offers, or internal stock/GST metadata).
 */
export function createCatalogHandlers(
  store: MockCommerceStore = mockCommerceStore,
) {
  return [
    http.get("/catalog-api/api/category", () => {
      return HttpResponse.json(store.getPublicCategories(), { status: 200 });
    }),

    http.get("/catalog-api/api/products", ({ request }) => {
      const url = new URL(request.url);
      const search = url.searchParams.get("search") ?? undefined;
      const rawCategoryId = url.searchParams.get("categoryId");
      const categoryId = rawCategoryId ? Number(rawCategoryId) : undefined;
      return HttpResponse.json(
        store.getPublicProducts({
          search,
          categoryId: Number.isFinite(categoryId) ? categoryId : undefined,
        }),
        { status: 200 },
      );
    }),

    http.get("/catalog-api/api/products/:productId/suppliers", ({ params }) => {
      const productId = Number(params.productId);
      const list = store.getPublicProductSuppliers(productId);
      if (!list) {
        return HttpResponse.json(
          { status: 404, code: "NOT_FOUND", message: "Product not found." },
          { status: 404 },
        );
      }
      return HttpResponse.json(list, { status: 200 });
    }),

    http.get("/catalog-api/api/suppliers/:supplierId", ({ params }) => {
      const supplierId = Number(params.supplierId);
      const supplier = store.getPublicSupplier(supplierId);
      if (!supplier) {
        return HttpResponse.json(
          { status: 404, code: "NOT_FOUND", message: "Supplier not found." },
          { status: 404 },
        );
      }
      return HttpResponse.json(supplier, { status: 200 });
    }),
  ];
}

export const catalogHandlers = createCatalogHandlers();
