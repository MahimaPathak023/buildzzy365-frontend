import React from "react";
import { PackageOpen, RotateCcw } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  onReset?: () => void;
  resetLabel?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No Construction Materials Found",
  description = "No products matched your active filters or search terms. Try adjusting the radius, brand, or grade filter.",
  onReset,
  resetLabel = "Reset Filters",
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto my-8 shadow-xs">
      <div className="w-16 h-16 rounded-2xl bg-[#D1F0DF]/60 text-[#086B3A] flex items-center justify-center mb-4">
        <PackageOpen className="w-8 h-8" />
      </div>
      <h3 className="text-base font-bold text-[#1F2937] mb-1">{title}</h3>
      <p className="text-xs text-[#6B7280] leading-relaxed max-w-sm mb-6">
        {description}
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="bg-[#086B3A] hover:bg-[#06522c] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center space-x-2 shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetLabel}</span>
        </button>
      )}
    </div>
  );
};

