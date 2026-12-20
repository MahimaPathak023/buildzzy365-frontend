import React, { useState } from "react";
import { Link } from "react-router";
import { Star, Heart, Check, ShoppingCart, MapPin, Sparkles } from "lucide-react";
import type { Product } from "../../types";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  addToCart,
  getProductSupplierId,
  selectCartSupplier,
} from "../../features/cart/cartSlice";
import { useNotification } from "./notifications";

interface ProductCardProps {
  product: Product;
  onOpenDetails?: (product: Product) => void;
  variant?: "grid" | "compact";
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpenDetails,
}) => {
  const dispatch = useAppDispatch();
  const { notify } = useNotification();
  const cartSupplier = useAppSelector(selectCartSupplier);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const productSupplierId = getProductSupplierId(product);
    const hasConflict = Boolean(cartSupplier && cartSupplier.id !== productSupplierId);

    dispatch(addToCart({ product, quantity: 1 }));
    if (hasConflict && cartSupplier) {
      notify(
        `An order can only use one supplier yard. Your cart currently has items from ${cartSupplier.name}.`,
        "info",
      );
      return;
    }

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  // Helper to render stylized product placeholder graphic based on category
  const renderProductGraphic = () => {
    switch (product.categorySlug) {
      case "cement-concrete":
        return (
          <div className="w-16 h-22 bg-amber-400 rounded-md border-2 border-amber-600 flex flex-col items-center justify-center text-center shadow-xs">
            <span className="text-[9px] font-black text-amber-950 leading-none">
              {product.brand}
            </span>
            <span className="text-[7px] font-bold text-amber-900 mt-1 uppercase">
              {product.grade?.slice(0, 8) || "CEMENT"}
            </span>
          </div>
        );
      case "bricks-blocks":
        return (
          <div className="flex flex-col gap-1 items-center">
            <div className="w-20 h-4 bg-red-600 rounded-xs shadow-2xs"></div>
            <div className="w-20 h-4 bg-red-700 rounded-xs shadow-2xs"></div>
            <div className="w-20 h-4 bg-red-600 rounded-xs shadow-2xs"></div>
          </div>
        );
      case "tiles-flooring":
        return (
          <div className="w-18 h-18 bg-slate-200 rounded-md border border-slate-300 flex items-center justify-center text-[10px] text-slate-600 font-mono shadow-xs">
            600x600mm
          </div>
        );
      case "paints-chemicals":
        return (
          <div className="w-16 h-20 bg-sky-600 rounded-md border-2 border-sky-800 flex flex-col items-center justify-center text-white text-center shadow-xs">
            <span className="text-[9px] font-black">{product.brand}</span>
            <span className="text-[7px] font-bold">20L Pail</span>
          </div>
        );
      case "plumbing":
        return (
          <div className="flex items-center gap-1">
            <div className="w-3 h-20 bg-slate-300 rounded-full border border-slate-400"></div>
            <div className="w-3 h-20 bg-slate-300 rounded-full border border-slate-400"></div>
            <div className="w-3 h-20 bg-slate-300 rounded-full border border-slate-400"></div>
          </div>
        );
      case "electrical":
        return (
          <div className="w-16 h-16 rounded-full border-4 border-amber-500 border-t-red-500 border-r-blue-500 flex items-center justify-center shadow-xs">
            <span className="text-[8px] font-bold text-slate-800">1.0mm²</span>
          </div>
        );
      default:
        return (
          <div className="w-16 h-16 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-center text-[#086B3A] font-bold text-xs">
            {product.brand}
          </div>
        );
    }
  };

  const bestTier = product.bulkTiers.find((t) => t.savingsPercent);

  return (
    <div
      onClick={() => onOpenDetails?.(product)}
      className="bg-white border border-slate-200 hover:border-[#086B3A] rounded-2xl p-3.5 flex flex-col justify-between hover:shadow-lg transition-all duration-200 relative group cursor-pointer"
    >
      {/* Top Wishlist & Tags */}
      <div className="flex items-center justify-between relative z-10 mb-2">
        {product.isBestseller ? (
          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-200">
            <Sparkles className="w-3 h-3 text-amber-600" /> Top Deal
          </span>
        ) : (
          <span className="text-[10px] font-medium text-[#6B7280]">
            {product.categoryName}
          </span>
        )}

        <button
          type="button"
          aria-label="Wishlist"
          onClick={(e) => {
            e.stopPropagation();
            setIsWishlisted(!isWishlisted);
          }}
          className={`p-1.5 rounded-full transition-colors ${
            isWishlisted
              ? "text-red-500 bg-red-50"
              : "text-slate-400 hover:text-red-500 hover:bg-slate-50"
          }`}
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Product Image Stage */}
      <div className="w-full h-32 bg-slate-50/70 rounded-xl border border-slate-100 flex items-center justify-center p-2 mb-3 relative overflow-hidden group-hover:bg-[#F8FAFC]">
        {renderProductGraphic()}
        {product.specifications.standard && (
          <span className="absolute bottom-1.5 left-2 bg-white/90 text-[9px] font-bold text-slate-700 px-1.5 py-0.5 rounded shadow-2xs border border-slate-200 font-mono">
            {product.specifications.standard}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="space-y-1.5 flex-1">
        <h4 className="text-xs font-bold text-[#1F2937] line-clamp-1 group-hover:text-[#086B3A] transition-colors">
          {product.name}
        </h4>
        <p className="text-[11px] text-[#6B7280] line-clamp-1">
          {product.specifications.packaging || product.shortDescription}
        </p>

        {/* Rating and Reviews */}
        <div className="flex items-center space-x-1.5 text-xs pt-0.5">
          <div className="flex items-center text-amber-500 font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-0.5" />
            <span className="text-[11px] text-slate-800 font-extrabold">
              {product.rating}
            </span>
          </div>
          <span className="text-[10px] text-[#6B7280]">
            ({product.reviewCount > 999 ? `${(product.reviewCount / 1000).toFixed(1)}k` : product.reviewCount})
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-[10px] text-emerald-800 font-medium flex items-center gap-0.5">
            <MapPin className="w-2.5 h-2.5 text-[#086B3A]" />
            {product.supplier.distanceKm} km
          </span>
        </div>

        {/* Price & Bulk Discount Badge */}
        <div className="pt-1.5">
          <div className="flex items-baseline space-x-1.5">
            <span className="text-base font-black text-[#1F2937]">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-[#6B7280]">/ {product.unit}</span>
            {product.mrp > product.price && (
              <span className="text-[10px] text-slate-400 line-through">
                ₹{product.mrp}
              </span>
            )}
          </div>
          {bestTier && (
            <div className="text-[10px] font-bold text-[#086B3A] bg-[#D1F0DF] px-2 py-0.5 rounded-md inline-block mt-1">
              ₹{bestTier.pricePerUnit}/{product.unit} on {bestTier.minQty}+ {product.unit}s
            </div>
          )}
        </div>
      </div>

      {/* Add to Cart Button */}
      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-2">
        <button
          type="button"
          onClick={handleAddToCart}
          className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs transition-all flex items-center justify-center space-x-1.5 shadow-xs ${
            justAdded
              ? "bg-[#086B3A] text-white"
              : "border border-[#086B3A] text-[#086B3A] hover:bg-[#086B3A] hover:text-white"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added!</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <Link
          to={`/products?category=${product.categorySlug}`}
          onClick={(e) => e.stopPropagation()}
          className="p-2 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 transition-colors"
          title="Similar Products"
        >
          <span className="text-xs font-semibold">View</span>
        </Link>
      </div>
    </div>
  );
};
