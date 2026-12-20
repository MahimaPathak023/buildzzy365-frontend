import React, { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useGetCategoriesQuery } from "../../services/catalogApi";
import { toCategoryViewModel } from "../../adapters/catalogAdapter";

export const CategoryGrid: React.FC = () => {
  const { data: apiCategories = [], isLoading, isError, refetch } = useGetCategoriesQuery();

  const categories = useMemo(
    () =>
      apiCategories
        .filter((category) => category.active !== false)
        .map((category) => toCategoryViewModel(category)),
    [apiCategories],
  );

  const getCategoryGraphic = (slug: string) => {
    switch (slug) {
      case "cement-concrete":
        return (
          <div className="w-14 h-14 rounded-xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center group-hover:scale-105 transition-transform">
            <span className="text-xs font-black text-amber-950">50kg</span>
            <span className="text-[9px] font-bold text-amber-800">CEMENT</span>
          </div>
        );
      case "bricks-blocks":
        return (
          <div className="w-14 h-14 rounded-xl bg-red-50 border border-red-200 flex flex-col items-center justify-center group-hover:scale-105 transition-transform">
            <div className="flex flex-col gap-0.5">
              <div className="w-8 h-2 bg-red-700 rounded-xs"></div>
              <div className="w-8 h-2 bg-red-800 rounded-xs"></div>
              <div className="w-8 h-2 bg-red-700 rounded-xs"></div>
            </div>
          </div>
        );
      case "tiles-flooring":
        return (
          <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-8 h-8 bg-slate-200 border border-slate-400 rounded-xs flex items-center justify-center text-[7px] font-mono text-slate-600">
              600x600
            </div>
          </div>
        );
      case "paints-chemicals":
        return (
          <div className="w-14 h-14 rounded-xl bg-sky-50 border border-sky-200 flex flex-col items-center justify-center group-hover:scale-105 transition-transform">
            <span className="text-[9px] font-black text-sky-900">ASIAN</span>
            <span className="text-[8px] font-bold text-sky-700">20L</span>
          </div>
        );
      case "plumbing":
        return (
          <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center gap-1 group-hover:scale-105 transition-transform">
            <div className="w-2 h-7 bg-blue-400 rounded-full"></div>
            <div className="w-2 h-7 bg-blue-500 rounded-full"></div>
            <div className="w-2 h-7 bg-blue-600 rounded-full"></div>
          </div>
        );
      case "electrical":
        return (
          <div className="w-14 h-14 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-8 h-8 rounded-full border-4 border-amber-500 border-t-red-500 flex items-center justify-center text-[7px] font-bold text-amber-900">
              1.0mm
            </div>
          </div>
        );
      case "sanitary-bath":
        return (
          <div className="w-14 h-14 rounded-xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-800 font-bold text-base group-hover:scale-105 transition-transform">
            🚽
          </div>
        );
      case "hardware-tools":
        return (
          <div className="w-14 h-14 rounded-xl bg-yellow-50 border border-yellow-200 flex items-center justify-center text-yellow-800 font-bold text-base group-hover:scale-105 transition-transform">
            🧰
          </div>
        );
      default:
        return (
          <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#086B3A] font-bold">
            🧱
          </div>
        );
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-[#1F2937]">Shop by Category</h3>
          <p className="text-xs text-[#6B7280]">
            Browse construction materials across all core building phases
          </p>
        </div>
        <Link
          to="/products"
          className="text-xs font-bold text-[#086B3A] hover:underline flex items-center gap-1 group"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col items-center space-y-2 animate-pulse"
            >
              <div className="w-14 h-14 rounded-xl bg-slate-100" />
              <div className="h-3.5 w-20 rounded bg-slate-200" />
              <div className="h-2.5 w-16 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-3">
          <p className="text-xs font-semibold text-red-700">
            Could not load material categories from the catalog service.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-1.5 bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-[#6B7280]">
          No active categories available yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="bg-white border border-slate-200 hover:border-[#086B3A] rounded-2xl p-3.5 flex flex-col items-center text-center transition-all hover:shadow-md group shadow-2xs"
            >
              <div className="mb-2">{getCategoryGraphic(cat.slug)}</div>
              <span className="text-xs font-bold text-[#1F2937] group-hover:text-[#086B3A] transition-colors leading-snug">
                {cat.name}
              </span>
              <span className="text-[10px] text-[#6B7280] mt-0.5 line-clamp-1">
                {cat.itemCount > 0 ? `${cat.itemCount} Products` : cat.description || "Browse supplies"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
