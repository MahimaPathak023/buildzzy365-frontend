import React, { useState } from "react";
import {
  X,
  Star,
  ShoppingCart,
  ShieldCheck,
  Plus,
  Minus,
  Check,
} from "lucide-react";
import type { Product } from "../../types";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  addToCart,
  getProductSupplierId,
  selectCartSupplier,
} from "../cart/cartSlice";
import { useNotification } from "../../components/common/notifications";

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const { notify } = useNotification();
  const cartSupplier = useAppSelector(selectCartSupplier);
  const [quantity, setQuantity] = useState(10);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const handleAddToCart = () => {
    const productSupplierId = getProductSupplierId(product);
    const hasConflict = Boolean(cartSupplier && cartSupplier.id !== productSupplierId);

    dispatch(addToCart({ product, quantity }));
    if (hasConflict && cartSupplier) {
      notify(
        `An order can only use one supplier yard. Your cart currently has items from ${cartSupplier.name}.`,
        "info",
      );
      return;
    }

    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <span className="bg-[#D1F0DF] text-[#086B3A] text-xs font-bold px-2.5 py-0.5 rounded-md">
              Verified Stockist
            </span>
            <span className="text-xs text-[#6B7280]">• SKU: {product.id.toUpperCase()}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Left: Graphic and Specs */}
            <div className="space-y-4">
              <div className="w-full h-52 bg-amber-50/70 border-2 border-amber-200 rounded-2xl flex flex-col items-center justify-center p-4 relative">
                {product.specifications.standard && (
                  <span className="absolute top-3 left-3 bg-[#086B3A] text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full shadow-2xs">
                    {product.specifications.standard}
                  </span>
                )}
                <div className="w-24 h-36 bg-amber-400 rounded-xl border-3 border-amber-600 flex flex-col items-center justify-center text-center shadow-md">
                  <span className="text-sm font-black text-amber-950">{product.brand}</span>
                  <span className="text-[10px] font-bold text-amber-900 mt-1 uppercase">
                    {product.grade?.slice(0, 10) || "MATERIAL"}
                  </span>
                  <span className="text-[8px] text-amber-950 font-bold mt-2">
                    {product.unitWeightKg} KG NETT
                  </span>
                </div>
              </div>

              {/* IS Standards & Performance Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-[#6B7280] block">Standard</span>
                  <span className="font-bold text-[#1F2937]">
                    {product.specifications.standard || "IS Certified"}
                  </span>
                </div>
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-[#6B7280] block">Packaging</span>
                  <span className="font-bold text-[#1F2937]">
                    {product.specifications.packaging || "Industrial Pack"}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Buy Box & Tier Slabs */}
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-black text-[#1F2937] leading-snug">
                  {product.name}
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">{product.shortDescription}</p>
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 text-xs">
                <div className="flex text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400 mr-1" />
                  <span>{product.rating}</span>
                </div>
                <span className="text-[#6B7280]">
                  ({product.reviewCount} Verified Contractor Reviews)
                </span>
              </div>

              {/* Price Box */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#6B7280] block">Retail Rate (GST Included)</span>
                  <div className="text-2xl font-black text-[#1F2937]">
                    ₹{product.price.toLocaleString("en-IN")}{" "}
                    <span className="text-xs font-normal text-[#6B7280]">/ {product.unit}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#086B3A] bg-[#D1F0DF] px-2.5 py-1 rounded-full">
                  {product.inStockQty > 0
                    ? `In Stock: ${product.inStockQty} Available`
                    : product.inStock
                      ? "In Stock"
                      : "Out of Stock"}
                </span>
              </div>

              {/* Wholesale Pricing Slabs */}
              {product.bulkTiers.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#1F2937] block">
                    Contractor Wholesale Slabs
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {product.bulkTiers.map((tier, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-xl border text-center ${
                          quantity >= tier.minQty
                            ? "border-[#086B3A] bg-[#D1F0DF]/30"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="font-bold text-slate-700 text-[11px]">
                          {tier.minQty}+ {product.unit}s
                        </div>
                        <div className="text-xs font-black text-[#086B3A]">
                          ₹{tier.pricePerUnit} /{product.unit}
                        </div>
                        {tier.savingsPercent && (
                          <div className="text-[9px] text-[#086B3A] font-semibold">
                            Save {tier.savingsPercent}%
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Yard Seller */}
              <div className="p-3 bg-[#D1F0DF]/30 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-[#1F2937] flex items-center gap-1">
                    {product.supplier.name}
                    <ShieldCheck className="w-3.5 h-3.5 text-[#086B3A]" />
                  </div>
                  <div className="text-[10px] text-[#6B7280]">
                    {product.supplier.locality} • {product.supplier.distanceKm} km away
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#086B3A]">★ {product.supplier.rating}</span>
              </div>

            </div>

          </div>

          {/* Recommended Uses */}
          {product.specifications.recommendedUses && (
            <div className="pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-[#1F2937] block mb-1.5">
                Recommended Applications:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {product.specifications.recommendedUses.map((use, i) => (
                  <span
                    key={i}
                    className="bg-slate-100 text-[#1F2937] text-[10px] font-semibold px-2.5 py-1 rounded-lg"
                  >
                    ✓ {use}
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Bottom CTA */}
        <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 5))}
              className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 text-xs font-black text-[#1F2937] min-w-8 text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 5)}
              className="px-3 py-2 text-slate-600 hover:bg-slate-100 font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className={`flex-1 py-3 px-6 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-2 ${
              justAdded
                ? "bg-[#086B3A] text-white"
                : "bg-[#F97316] hover:bg-[#ea580c] text-white"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Cart!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>
                  Add {quantity} {product.unit}s to Cart • ₹
                  {(product.price * quantity).toLocaleString("en-IN")}
                </span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
