import React from "react";

interface LoadingSkeletonProps {
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 animate-pulse shadow-2xs"
        >
          {/* Tag & Wishlist skeleton */}
          <div className="flex justify-between items-center">
            <div className="h-4 bg-slate-200 rounded-md w-24"></div>
            <div className="w-6 h-6 bg-slate-200 rounded-full"></div>
          </div>

          {/* Image skeleton */}
          <div className="w-full h-32 bg-slate-100 rounded-xl"></div>

          {/* Title skeleton */}
          <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
          <div className="h-3 bg-slate-100 rounded-md w-1/2"></div>

          {/* Rating skeleton */}
          <div className="flex items-center space-x-2">
            <div className="h-3 bg-slate-200 rounded-md w-16"></div>
            <div className="h-3 bg-slate-100 rounded-md w-12"></div>
          </div>

          {/* Price & CTA skeleton */}
          <div className="pt-2 flex items-center justify-between">
            <div className="h-6 bg-slate-200 rounded-md w-20"></div>
            <div className="h-8 bg-slate-200 rounded-xl w-28"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

