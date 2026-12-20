import React, { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, RefreshCw, Sparkles } from "lucide-react";
import type { Product } from "../../types";
import { ProductCard } from "../../components/common/ProductCard";
import { LoadingSkeleton } from "../../components/common/LoadingSkeleton";
import { useMarketplaceProducts } from "../../hooks/useMarketplaceProducts";
import { slugify } from "../../adapters/catalogAdapter";

interface FeaturedProductsProps {
  onOpenDetails: (product: Product) => void;
}

export const FeaturedProducts: React.FC<FeaturedProductsProps> = ({
  onOpenDetails,
}) => {
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");
  const { products, categories, isLoading, isError, refetch } =
    useMarketplaceProducts();

  const filterTabs = useMemo(
    () => [
      { label: "All Supplies", value: "all" },
      ...categories
        .filter((category) => category.active !== false)
        .slice(0, 4)
        .map((category) => ({
          label: category.name,
          value: slugify(category.name),
        })),
    ],
    [categories],
  );

  const featured = useMemo(
    () =>
      products
        .filter((p) => {
          if (activeCategoryFilter === "all") return true;
          return p.categorySlug === activeCategoryFilter;
        })
        .slice(0, 6),
    [activeCategoryFilter, products],
  );

  return (
    <section className="space-y-4">
      {/* Header and Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-xl font-black text-[#1F2937]">Featured Products</h3>
            <span className="bg-[#D1F0DF] text-[#086B3A] text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Yard Rates
            </span>
          </div>
          <p className="text-xs text-[#6B7280]">
            Guaranteed stock delivered within 24-48 hours in Bangalore (560001)
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveCategoryFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeCategoryFilter === tab.value
                  ? "bg-[#086B3A] text-white shadow-xs"
                  : "bg-white text-[#6B7280] hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <Link
            to="/products"
            className="text-xs font-bold text-[#086B3A] hover:underline flex items-center gap-1 ml-2 shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 6 Products Grid */}
      {isLoading ? (
        <LoadingSkeleton count={6} />
      ) : isError ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-xs font-semibold text-red-700">
            Could not load featured supplies right now.
          </p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-1.5 bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : featured.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-[#6B7280]">
          No featured products available in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </div>
      )}
    </section>
  );
};
