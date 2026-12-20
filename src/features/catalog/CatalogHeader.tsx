import React from "react";
import { Link } from "react-router";
import { SlidersHorizontal } from "lucide-react";
import type { FilterState } from "../../types";

interface CatalogHeaderProps {
  totalCount: number;
  categoryName: string;
  sortBy: FilterState["sortBy"];
  onSortChange: (sort: FilterState["sortBy"]) => void;
  onOpenMobileFilters: () => void;
  activeFilterCount: number;
}

export const CatalogHeader: React.FC<CatalogHeaderProps> = ({
  totalCount,
  categoryName,
  sortBy,
  onSortChange,
  onOpenMobileFilters,
  activeFilterCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      
      {/* Breadcrumbs & Title */}
      <div>
        <nav className="text-xs text-[#6B7280] flex items-center space-x-1.5 font-medium">
          <Link to="/" className="hover:underline hover:text-[#086B3A]">
            Home
          </Link>
          <span>›</span>
          <span className="text-[#1F2937] font-bold">{categoryName}</span>
        </nav>
        <h1 className="text-2xl font-black text-[#1F2937] mt-1">{categoryName}</h1>
        <p className="text-xs text-[#6B7280]">
          Showing {totalCount} verified products available for Bangalore (560001) dispatch
        </p>
      </div>

      {/* Actions: Mobile Filter Toggle + Sort By */}
      <div className="flex items-center space-x-3">
        {/* Mobile Filter Toggle */}
        <button
          type="button"
          onClick={onOpenMobileFilters}
          className="lg:hidden flex items-center space-x-1.5 text-xs font-bold bg-white border border-slate-300 px-3.5 py-2 rounded-xl text-[#1F2937] hover:bg-slate-50"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#086B3A]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="bg-[#086B3A] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Sort Selector */}
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-[#6B7280] font-semibold hidden sm:inline">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as FilterState["sortBy"])}
            className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-[#1F2937] focus:ring-2 focus:ring-[#086B3A]/20 focus:outline-none"
          >
            <option value="proximity">Nearest Yard (Proximity)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="fastest_delivery">Fastest Dispatch (&lt;4 Hrs)</option>
            <option value="rating">Highest Contractor Rating</option>
          </select>
        </div>
      </div>

    </div>
  );
};
