import React from "react";
import { Filter, RotateCcw, ShieldCheck, MapPin } from "lucide-react";
import type { FilterState } from "../../types";

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (updated: Partial<FilterState>) => void;
  onReset: () => void;
  availableBrands: string[];
  availableGrades: string[];
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  availableBrands,
  availableGrades,
}) => {
  const handleBrandToggle = (brand: string) => {
    const next = filters.selectedBrand.includes(brand)
      ? filters.selectedBrand.filter((b) => b !== brand)
      : [...filters.selectedBrand, brand];
    onChange({ selectedBrand: next });
  };

  const handleGradeToggle = (grade: string) => {
    const next = filters.selectedGrade.includes(grade)
      ? filters.selectedGrade.filter((g) => g !== grade)
      : [...filters.selectedGrade, grade];
    onChange({ selectedGrade: next });
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-3xl p-5 space-y-6 shadow-xs">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <span className="text-xs font-black uppercase tracking-wider text-[#1F2937] flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-[#086B3A]" />
          <span>Filter Supplies</span>
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-bold text-[#086B3A] hover:underline flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset All</span>
        </button>
      </div>

      {/* Yard Distance (Hyperlocal logistics) */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[#1F2937] flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-[#086B3A]" />
          <span>Yard Distance Radius</span>
        </label>
        <div className="space-y-1.5 text-xs text-[#6B7280]">
          {[
            { value: 5, label: "Within 5 km (Fastest Dispatch <4h)" },
            { value: 15, label: "Within 15 km (Wholesale Yards)" },
            { value: 50, label: "All Bangalore (Direct Mill)" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center space-x-2 cursor-pointer font-medium hover:text-[#1F2937]"
            >
              <input
                type="radio"
                name="distance"
                checked={filters.maxDistanceKm === opt.value}
                onChange={() => onChange({ maxDistanceKm: opt.value })}
                className="text-[#086B3A] focus:ring-[#086B3A]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Grades Filter */}
      {availableGrades.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <label className="text-xs font-bold text-[#1F2937] block">
            Grades & Standards
          </label>
          <div className="space-y-1.5 text-xs text-[#6B7280]">
            {availableGrades.map((grade) => (
              <label
                key={grade}
                className="flex items-center space-x-2 cursor-pointer font-medium hover:text-[#1F2937]"
              >
                <input
                  type="checkbox"
                  checked={filters.selectedGrade.includes(grade)}
                  onChange={() => handleGradeToggle(grade)}
                  className="rounded text-[#086B3A] focus:ring-[#086B3A]"
                />
                <span>{grade}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Brands Filter */}
      {availableBrands.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <label className="text-xs font-bold text-[#1F2937] block">
            Approved Brands
          </label>
          <div className="space-y-1.5 text-xs text-[#6B7280] max-h-48 overflow-y-auto pr-1">
            {availableBrands.map((brand) => (
              <label
                key={brand}
                className="flex items-center space-x-2 cursor-pointer font-medium hover:text-[#1F2937]"
              >
                <input
                  type="checkbox"
                  checked={filters.selectedBrand.includes(brand)}
                  onChange={() => handleBrandToggle(brand)}
                  className="rounded text-[#086B3A] focus:ring-[#086B3A]"
                />
                <span>{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Verification & Tax Invoice Toggles */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <label className="flex items-center space-x-2 cursor-pointer text-xs font-bold text-[#1F2937]">
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => onChange({ verifiedOnly: e.target.checked })}
            className="rounded text-[#086B3A] focus:ring-[#086B3A]"
          />
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#086B3A]" />
            <span>Verified Stockist Yards Only</span>
          </span>
        </label>
        <label className="flex items-center space-x-2 cursor-pointer text-xs font-bold text-[#1F2937]">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ inStockOnly: e.target.checked })}
            className="rounded text-[#086B3A] focus:ring-[#086B3A]"
          />
          <span>In Stock for Immediate Dispatch</span>
        </label>
      </div>

    </aside>
  );
};
