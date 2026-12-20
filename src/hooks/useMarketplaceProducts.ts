import { useCallback, useEffect, useMemo, useState } from "react";
import type { Product } from "../types";
import { hydrateMarketplaceProducts } from "../adapters/catalogAdapter";
import {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useLazyGetProductSuppliersQuery,
  useLazyGetSupplierQuery,
} from "../services/catalogApi";

interface UseMarketplaceProductsOptions {
  search?: string;
  categoryId?: number;
  skip?: boolean;
}

/** Reads normalized RTK Query responses and exposes card-ready marketplace products. */
export const useMarketplaceProducts = (
  options?: string | UseMarketplaceProductsOptions,
) => {
  const normalized =
    typeof options === "string" ? { search: options } : (options ?? {});
  const { search, categoryId, skip = false } = normalized;

  const [retryCount, setRetryCount] = useState(0);
  const [hydrationState, setHydrationState] = useState<{
    requestKey: string;
    products: Product[];
    error: boolean;
  }>({
    requestKey: "",
    products: [],
    error: false,
  });

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const {
    data: catalogPage,
    isLoading: isProductsLoading,
    isFetching: isProductsFetching,
    isError: isProductsError,
    refetch: refetchProducts,
  } = useGetProductsQuery(
    {
      search: search || undefined,
      categoryId,
    },
    { skip },
  );

  const [fetchProductSuppliers] = useLazyGetProductSuppliersQuery();
  const [fetchSupplier] = useLazyGetSupplierQuery();

  const catalogProducts = useMemo(
    () => (skip ? [] : (catalogPage?.content ?? [])),
    [catalogPage?.content, skip],
  );

  const requestKey = useMemo(() => {
    if (skip || !catalogPage || catalogProducts.length === 0) return "";
    const productIds = catalogProducts.map((product) => product.id).join(",");
    const categoryKey = categories
      .map((category) => `${category.id}:${category.name}`)
      .join(",");
    return `${retryCount}|${productIds}|${categoryKey}`;
  }, [catalogPage, catalogProducts, categories, retryCount, skip]);

  useEffect(() => {
    if (!requestKey) return;
    let cancelled = false;

    const load = async () => {
      const next = await hydrateMarketplaceProducts(
        catalogProducts,
        categories,
        (productId) => fetchProductSuppliers(productId).unwrap(),
        (supplierId) => fetchSupplier(supplierId).unwrap(),
      );

      if (!cancelled) {
        setHydrationState({ requestKey, products: next, error: false });
      }
    };

    void load().catch(() => {
      if (!cancelled) {
        setHydrationState({ requestKey, products: [], error: true });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [catalogProducts, categories, fetchProductSuppliers, fetchSupplier, requestKey]);

  const isHydrating =
    Boolean(requestKey) && hydrationState.requestKey !== requestKey;
  const isHydrationError =
    Boolean(requestKey) &&
    hydrationState.requestKey === requestKey &&
    hydrationState.error;

  const products = useMemo(
    () =>
      requestKey && hydrationState.requestKey === requestKey && !hydrationState.error
        ? hydrationState.products
        : [],
    [hydrationState, requestKey],
  );

  const refetch = useCallback(() => {
    if (isCategoriesError) void refetchCategories();
    if (isProductsError) void refetchProducts();
    setRetryCount((count) => count + 1);
  }, [isCategoriesError, isProductsError, refetchCategories, refetchProducts]);

  return {
    products,
    categories,
    isLoading:
      !skip &&
      (isCategoriesLoading ||
        isProductsLoading ||
        isProductsFetching ||
        isHydrating),
    isError: !skip && (isCategoriesError || isProductsError || isHydrationError),
    refetch,
  };
};
