import React, { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { Menu, RefreshCw } from "lucide-react";
import { useGetCategoriesQuery } from "../../services/catalogApi";
import { toCategoryViewModel } from "../../adapters/catalogAdapter";

export const CategoryNav: React.FC = () => {
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const { data: apiCategories = [], isLoading, isError, refetch } = useGetCategoriesQuery();

  const categories = useMemo(
    () =>
      apiCategories
        .filter((category) => category.active !== false)
        .map((category) => toCategoryViewModel(category)),
    [apiCategories],
  );

  return (
    <div className="bg-white border-b border-slate-200 px-4 md:px-8 py-2 overflow-x-auto shadow-2xs">
      <div className="max-w-7xl mx-auto flex items-center space-x-6 text-xs font-semibold text-[#6B7280]">
        {/* All Categories Link */}
        <Link
          to="/products"
          className={`flex items-center space-x-1.5 py-1 shrink-0 transition-colors ${
            !activeCategory
              ? "text-[#086B3A] font-bold border-b-2 border-[#086B3A]"
              : "hover:text-[#086B3A]"
          }`}
        >
          <Menu className="w-4 h-4" />
          <span>All Categories</span>
        </Link>

        {isLoading &&
          Array.from({ length: 6 }).map((_, index) => (
            <span
              key={index}
              className="h-4 w-24 rounded-md bg-slate-100 animate-pulse shrink-0"
              aria-hidden="true"
            />
          ))}

        {isError && (
          <button
            type="button"
            onClick={() => void refetch()}
            className="flex items-center gap-1 py-1 text-red-600 hover:text-red-700 font-semibold shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry categories</span>
          </button>
        )}

        {/* Categories Strip */}
        {!isLoading &&
          !isError &&
          categories.map((category) => {
            const isActive = activeCategory === category.slug;
            return (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                className={`py-1 shrink-0 transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-[#086B3A] font-bold border-b-2 border-[#086B3A]"
                    : "hover:text-[#086B3A]"
                }`}
              >
                {category.name}
              </Link>
            );
          })}
      </div>
    </div>
  );
};
