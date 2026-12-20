import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { ProductCard } from "../../components/common/ProductCard";
import { LoadingSkeleton } from "../../components/common/LoadingSkeleton";
import { EmptyState } from "../../components/common/EmptyState";
import { CartDrawer } from "../cart/CartDrawer";
import { ProductDetailsModal } from "../home/ProductDetailsModal";
import { CatalogHeader } from "./CatalogHeader";
import { FilterSidebar } from "./FilterSidebar";
import type { FilterState, Product } from "../../types";
import {
  useGetCategoriesQuery,
  useGetProductsQuery,
  useLazyGetProductSuppliersQuery,
  useLazyGetSupplierQuery,
} from "../../services/catalogApi";
import {
  hydrateMarketplaceProducts,
  slugify,
} from "../../adapters/catalogAdapter";

export const ProductCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state
  const categoryParam = searchParams.get("category") || "all";
  const searchParam = searchParams.get("search") || "";

  // URL values are derived on every render; only non-URL filters are local.
  const [filterState, setFilterState] = useState<
    Omit<FilterState, "searchQuery" | "selectedCategory">
  >({
    selectedBrand: [],
    selectedGrade: [],
    maxDistanceKm: 15,
    verifiedOnly: false,
    inStockOnly: false,
    minPrice: 0,
    maxPrice: 100000,
    sortBy: "proximity",
  });

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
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

  const activeCategoryObj = useMemo(
    () =>
      categories.find(
        (category) =>
          category.active !== false && slugify(category.name) === categoryParam,
      ),
    [categories, categoryParam],
  );

  const isUnknownCategory =
    categoryParam !== "all" &&
    !isCategoriesLoading &&
    !isCategoriesError &&
    !activeCategoryObj;

  const shouldSkipProductsQuery =
    isCategoriesError ||
    (categoryParam !== "all" && isCategoriesLoading) ||
    isUnknownCategory;

  const {
    data: catalogPage,
    isLoading: isProductsLoading,
    isFetching: isProductsFetching,
    isError: isProductsError,
    refetch: refetchProducts,
  } = useGetProductsQuery(
    {
      search: searchParam || undefined,
      categoryId: activeCategoryObj?.id,
    },
    { skip: shouldSkipProductsQuery },
  );

  const [fetchProductSuppliers] = useLazyGetProductSuppliersQuery();
  const [fetchSupplier] = useLazyGetSupplierQuery();

  const filters = useMemo<FilterState>(
    () => ({
      ...filterState,
      selectedCategory: categoryParam,
      searchQuery: searchParam,
    }),
    [categoryParam, filterState, searchParam],
  );

  const catalogProducts = useMemo(
    () => (shouldSkipProductsQuery ? [] : (catalogPage?.content ?? [])),
    [catalogPage?.content, shouldSkipProductsQuery],
  );

  const requestKey = useMemo(() => {
    if (shouldSkipProductsQuery || !catalogPage || catalogProducts.length === 0) {
      return "";
    }
    const productIds = catalogProducts.map((product) => product.id).join(",");
    const categoryKey = categories
      .map((category) => `${category.id}:${category.name}`)
      .join(",");
    return `${retryCount}|${productIds}|${categoryKey}`;
  }, [catalogPage, catalogProducts, categories, retryCount, shouldSkipProductsQuery]);

  useEffect(() => {
    if (!requestKey) return;
    let cancelled = false;

    const loadMarketplaceProducts = async () => {
      const nextProducts = await hydrateMarketplaceProducts(
        catalogProducts,
        categories,
        (productId) => fetchProductSuppliers(productId).unwrap(),
        (supplierId) => fetchSupplier(supplierId).unwrap(),
      );

      if (!cancelled) {
        setHydrationState({ requestKey, products: nextProducts, error: false });
      }
    };

    void loadMarketplaceProducts().catch(() => {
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

  const isCatalogLoading =
    isCategoriesLoading ||
    (!shouldSkipProductsQuery &&
      (isProductsLoading || isProductsFetching || isHydrating));
  const isCatalogError =
    isCategoriesError ||
    (!shouldSkipProductsQuery && (isProductsError || isHydrationError));

  const marketplaceProducts = useMemo(
    () =>
      requestKey && hydrationState.requestKey === requestKey && !hydrationState.error
        ? hydrationState.products
        : [],
    [hydrationState, requestKey],
  );

  const handleRetryCatalog = useCallback(() => {
    if (isCategoriesError) void refetchCategories();
    if (isProductsError) void refetchProducts();
    setRetryCount((count) => count + 1);
  }, [isCategoriesError, isProductsError, refetchCategories, refetchProducts]);

  // Available brands and grades derived dynamically from current category
  const availableBrands = useMemo(() => {
    const list = marketplaceProducts
      .filter(
        (p) =>
          filters.selectedCategory === "all" ||
          p.categorySlug === filters.selectedCategory,
      )
      .map((p) => p.brand);
    return Array.from(new Set(list));
  }, [filters.selectedCategory, marketplaceProducts]);

  const availableGrades = useMemo(() => {
    const list = marketplaceProducts
      .filter(
        (p) =>
          (filters.selectedCategory === "all" ||
            p.categorySlug === filters.selectedCategory) &&
          p.grade,
      )
      .map((p) => p.grade as string);
    return Array.from(new Set(list));
  }, [filters.selectedCategory, marketplaceProducts]);

  // Filtering & Sorting
  const filteredProducts = useMemo(() => {
    return marketplaceProducts
      .filter((product) => {
        // Category filter
        if (
          filters.selectedCategory !== "all" &&
          product.categorySlug !== filters.selectedCategory
        ) {
          return false;
        }

        // Search filter
        if (filters.searchQuery.trim()) {
          const q = filters.searchQuery.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(q);
          const matchesBrand = product.brand.toLowerCase().includes(q);
          const matchesDesc = product.shortDescription.toLowerCase().includes(q);
          const matchesGrade = product.grade?.toLowerCase().includes(q);
          if (!matchesName && !matchesBrand && !matchesDesc && !matchesGrade) {
            return false;
          }
        }

        // Distance filter
        if (product.supplier.distanceKm > filters.maxDistanceKm) {
          return false;
        }

        // Brand filter
        if (
          filters.selectedBrand.length > 0 &&
          !filters.selectedBrand.includes(product.brand)
        ) {
          return false;
        }

        // Grade filter
        if (
          filters.selectedGrade.length > 0 &&
          (!product.grade || !filters.selectedGrade.includes(product.grade))
        ) {
          return false;
        }

        // Verified stockists only
        if (filters.verifiedOnly && !product.supplier.isVerified) {
          return false;
        }

        // In stock only
        if (filters.inStockOnly && !product.inStock) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (filters.sortBy) {
          case "proximity":
            return a.supplier.distanceKm - b.supplier.distanceKm;
          case "price_asc":
            return a.price - b.price;
          case "price_desc":
            return b.price - a.price;
          case "fastest_delivery":
            return a.dispatchTimeHours - b.dispatchTimeHours;
          case "rating":
            return b.rating - a.rating;
          default:
            return 0;
        }
      });
  }, [filters, marketplaceProducts]);

  const handleFilterChange = (updated: Partial<FilterState>) => {
    const nextParams = new URLSearchParams(searchParams);
    if (updated.searchQuery !== undefined) {
      if (updated.searchQuery) nextParams.set("search", updated.searchQuery);
      else nextParams.delete("search");
    }
    if (updated.selectedCategory !== undefined) {
      if (updated.selectedCategory !== "all") {
        nextParams.set("category", updated.selectedCategory);
      } else {
        nextParams.delete("category");
      }
    }
    if (updated.searchQuery !== undefined || updated.selectedCategory !== undefined) {
      setSearchParams(nextParams);
    }
    const localUpdates = { ...updated };
    delete localUpdates.searchQuery;
    delete localUpdates.selectedCategory;
    setFilterState((previous) => ({ ...previous, ...localUpdates }));
  };

  const handleResetFilters = () => {
    setFilterState({
      selectedBrand: [],
      selectedGrade: [],
      maxDistanceKm: 15,
      verifiedOnly: false,
      inStockOnly: false,
      minPrice: 0,
      maxPrice: 100000,
      sortBy: "proximity",
    });
    setSearchParams({});
  };

  const categoryHeaderTitle = filters.searchQuery
    ? `Search Results for "${filters.searchQuery}"`
    : activeCategoryObj
      ? activeCategoryObj.name
      : "All Construction Supplies";

  // Active filter count for mobile badge
  const activeFilterCount =
    filters.selectedBrand.length +
    filters.selectedGrade.length +
    (filters.maxDistanceKm !== 15 ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      {/* Global Headers */}
      <Header />
      <CategoryNav />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 py-6 w-full space-y-5 pb-20 md:pb-12">
        {/* Catalog Header */}
        <CatalogHeader
          totalCount={filteredProducts.length}
          categoryName={categoryHeaderTitle}
          sortBy={filters.sortBy}
          onSortChange={(sort) => handleFilterChange({ sortBy: sort })}
          onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
          activeFilterCount={activeFilterCount}
        />

        {/* Active Filter Pills Bar */}
        {(activeFilterCount > 0 || filters.searchQuery || filters.selectedCategory !== "all") && (
          <div className="flex items-center gap-2 flex-wrap text-xs bg-white p-3 rounded-2xl border border-slate-200">
            <span className="text-[#6B7280] font-semibold">Active Filters:</span>

            {filters.searchQuery && (
              <span className="bg-[#D1F0DF] text-[#086B3A] border border-emerald-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
                Search: {filters.searchQuery}
                <button
                  type="button"
                  onClick={() => handleFilterChange({ searchQuery: "" })}
                  className="hover:text-red-600 font-bold"
                >
                  ×
                </button>
              </span>
            )}

            {filters.selectedCategory !== "all" && (
              <span className="bg-[#D1F0DF] text-[#086B3A] border border-emerald-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
                Category: {activeCategoryObj?.name ?? filters.selectedCategory}
                <button
                  type="button"
                  onClick={() => handleFilterChange({ selectedCategory: "all" })}
                  className="hover:text-red-600 font-bold"
                >
                  ×
                </button>
              </span>
            )}

            {filters.selectedBrand.map((brand) => (
              <span
                key={brand}
                className="bg-[#D1F0DF] text-[#086B3A] border border-emerald-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5"
              >
                {brand}
                <button
                  type="button"
                  onClick={() =>
                    handleFilterChange({
                      selectedBrand: filters.selectedBrand.filter((b) => b !== brand),
                    })
                  }
                  className="hover:text-red-600 font-bold"
                >
                  ×
                </button>
              </span>
            ))}

            {filters.selectedGrade.map((grade) => (
              <span
                key={grade}
                className="bg-[#D1F0DF] text-[#086B3A] border border-emerald-300 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5"
              >
                {grade}
                <button
                  type="button"
                  onClick={() =>
                    handleFilterChange({
                      selectedGrade: filters.selectedGrade.filter((g) => g !== grade),
                    })
                  }
                  className="hover:text-red-600 font-bold"
                >
                  ×
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[#086B3A] font-bold hover:underline ml-auto"
            >
              Clear All
            </button>
          </div>
        )}

        {/* 2-Column Catalog: Filters Sidebar (1/4) + Product Grid (3/4) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-1 sticky top-28">
            <FilterSidebar
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              availableBrands={availableBrands}
              availableGrades={availableGrades}
            />
          </div>

          {/* Main Product Grid */}
          <div className="lg:col-span-3">
            {isCatalogLoading ? (
              <LoadingSkeleton count={6} />
            ) : isCatalogError ? (
              <div className="bg-white border border-red-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto my-8 shadow-xs">
                <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937] mb-1">
                  Unable to Load Catalog Supplies
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed max-w-sm mb-5">
                  We could not fetch live material listings from the catalog service. Please check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={handleRetryCatalog}
                  className="bg-[#086B3A] hover:bg-[#06522c] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center space-x-2 shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                description={
                  marketplaceProducts.length === 0
                    ? "No in-stock supplier offers are currently available for this category or search query."
                    : undefined
                }
                onReset={handleResetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetails={(prod) => setSelectedProduct(prod)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filter Slide-over Drawer */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end lg:hidden">
          <div className="bg-white w-full max-w-xs h-full p-5 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-[#1F2937]">Filter Supplies</h3>
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 flex-1">
              <FilterSidebar
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleResetFilters}
                availableBrands={availableBrands}
                availableGrades={availableGrades}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsMobileFiltersOpen(false)}
              className="w-full py-3 bg-[#086B3A] text-white font-bold text-xs rounded-xl shadow-xs"
            >
              Apply Filters ({filteredProducts.length} Items)
            </button>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductDetailsModal
        key={selectedProduct?.id ?? "none"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer />

      {/* Global Footer */}
      <Footer />

      {/* Mobile Sticky Bottom Nav */}
      <MobileBottomNav />
    </div>
  );
};
