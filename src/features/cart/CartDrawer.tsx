import React from "react";
import { useNavigate } from "react-router";
import {
  X,
  Trash2,
  Truck,
  ArrowRight,
  Plus,
  Minus,
  PackageCheck,
  Store,
  AlertTriangle,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  selectCartItems,
  selectIsCartOpen,
  selectCartSubtotal,
  selectCartTotalWeightKg,
  selectCartSupplier,
  selectCartSupplierConflict,
  selectHasMixedSuppliers,
  setCartOpen,
  updateQuantity,
  removeFromCart,
  toggleSelectItem,
  clearCart,
  resolveSupplierConflict,
} from "./cartSlice";
import { selectLocation } from "../location/locationSlice";

export const CartDrawer: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isOpen = useAppSelector(selectIsCartOpen);
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const totalWeightKg = useAppSelector(selectCartTotalWeightKg);
  const cartSupplier = useAppSelector(selectCartSupplier);
  const supplierConflict = useAppSelector(selectCartSupplierConflict);
  const hasMixedSuppliers = useAppSelector(selectHasMixedSuppliers);
  const location = useAppSelector(selectLocation);

  const selectedCount = items.filter((item) => item.selected).length;

  const totalTonsValue = totalWeightKg / 1000;
  const totalTons = totalTonsValue.toFixed(2);
  const configuredTruckCapacity = Number(import.meta.env.VITE_MINI_TRUCK_CAPACITY_TONS ?? 1.5);
  const miniTruckCapacityTons =
    Number.isFinite(configuredTruckCapacity) && configuredTruckCapacity > 0
      ? configuredTruckCapacity
      : 1.5;
  const rawLoadPercentage = Math.round((totalTonsValue / miniTruckCapacityTons) * 100);
  const loadPercentage = Math.min(rawLoadPercentage, 100);
  const isOverCapacity = rawLoadPercentage > 100;

  const handleCheckout = () => {
    if (hasMixedSuppliers || selectedCount === 0) return;
    dispatch(setCartOpen(false));
    navigate("/checkout");
  };

  return (
    <>
      {supplierConflict && (
        <div
          className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="supplier-conflict-title"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3
                  id="supplier-conflict-title"
                  className="text-sm font-black text-[#1F2937]"
                >
                  Single-Supplier Yard Order Rule
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Each order dispatches from one supplier yard. Your cart currently contains items from{" "}
                  <strong className="text-[#1F2937]">{supplierConflict.existingSupplierName}</strong>.
                  Replace your cart with{" "}
                  <strong className="text-[#1F2937]">{supplierConflict.product.name}</strong> from{" "}
                  <strong className="text-[#1F2937]">{supplierConflict.product.supplier.name}</strong>?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => dispatch(resolveSupplierConflict("cancel"))}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Keep Current Cart
              </button>
              <button
                type="button"
                onClick={() => dispatch(resolveSupplierConflict("replace"))}
                className="px-4 py-2 text-xs font-bold text-white bg-[#086B3A] hover:bg-[#06522c] rounded-xl shadow-xs transition-colors"
              >
                Replace Cart &amp; Add
              </button>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center space-x-2.5">
                <h3 className="text-base font-black text-[#1F2937]">
                  Materials Cart ({items.length})
                </h3>
                <span className="text-[10px] bg-[#D1F0DF] text-[#086B3A] font-bold px-2 py-0.5 rounded-full">
                  {location.city} {location.pincode}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Clear all items from your cart?")) {
                        dispatch(clearCart());
                      }
                    }}
                    className="text-xs text-red-600 hover:text-red-700 font-bold px-2 py-1 rounded hover:bg-red-50"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dispatch(setCartOpen(false))}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Single-Supplier Yard Banner */}
              {cartSupplier && (
                <div
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
                    hasMixedSuppliers
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-slate-50 border-slate-200 text-[#1F2937]"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Store className="w-4 h-4 text-[#086B3A] shrink-0" />
                    <div className="min-w-0">
                      <span className="text-[10px] text-[#6B7280] block">
                        Fulfilling Supplier Yard
                      </span>
                      <span className="font-bold truncate block">
                        {hasMixedSuppliers
                          ? "Multiple supplier yards detected — clear cart to proceed"
                          : cartSupplier.name}
                      </span>
                    </div>
                  </div>
                  {!hasMixedSuppliers && (
                    <span className="text-[10px] font-bold text-[#086B3A] bg-[#D1F0DF] px-2 py-0.5 rounded-full shrink-0">
                      Single Yard
                    </span>
                  )}
                </div>
              )}

              {/* Site Vehicle Load Indicator (Indian Construction Logistics) */}
              {items.length > 0 && (
                <div
                  className={`p-3.5 border rounded-2xl space-y-1.5 shadow-2xs ${
                    isOverCapacity
                      ? "bg-amber-50/70 border-amber-300"
                      : "bg-[#D1F0DF]/40 border-emerald-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span
                      className={`flex items-center gap-1.5 font-bold ${
                        isOverCapacity ? "text-amber-800" : "text-[#086B3A]"
                      }`}
                    >
                      <Truck className="w-4 h-4 shrink-0" />
                      <span>
                        Site Load: {totalTons} MT ({totalWeightKg.toLocaleString("en-IN")} kg)
                      </span>
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded shrink-0 ${
                        isOverCapacity
                          ? "text-amber-900 bg-amber-200/70"
                          : "text-[#086B3A] bg-[#D1F0DF]"
                      }`}
                    >
                      {isOverCapacity
                        ? `${rawLoadPercentage}% (${miniTruckCapacityTons}T Exceeded)`
                        : `${loadPercentage}% Mini-Truck Full`}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isOverCapacity ? "bg-amber-600" : "bg-[#086B3A]"
                      }`}
                      style={{ width: `${loadPercentage}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-[#6B7280]">
                    {isOverCapacity
                      ? `Exceeds single ${miniTruckCapacityTons}T mini-truck limit; requires heavy tipper or split dispatch.`
                      : `Consolidated into a single trip from ${cartSupplier?.name ?? "yard"} (${miniTruckCapacityTons}T vehicle capacity).`}
                  </p>
                </div>
              )}

              {/* Line Items List */}
              {items.length === 0 ? (
                <div className="py-16 text-center flex flex-col items-center justify-center">
                  <PackageCheck className="w-12 h-12 text-slate-300 mb-3" />
                  <h4 className="text-sm font-bold text-[#1F2937]">Your Cart is Empty</h4>
                  <p className="text-xs text-[#6B7280] max-w-xs mt-1">
                    Browse our verified yards for cement, steel, bricks, tiles, and plumbing supplies.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map(({ product, quantity, selected }) => (
                    <div
                      key={product.id}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => dispatch(toggleSelectItem(product.id))}
                        className="w-4 h-4 rounded text-[#086B3A] focus:ring-[#086B3A]"
                      />

                      {/* Thumbnail / Graphic */}
                      <div className="w-14 h-14 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-[9px] font-black text-amber-950 shrink-0">
                        {product.brand}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-[#1F2937] truncate">
                            {product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => dispatch(removeFromCart(product.id))}
                            className="text-slate-400 hover:text-red-500 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[10px] text-[#6B7280]">
                          ₹{product.price.toLocaleString("en-IN")} / {product.unit} •{" "}
                          {(product.unitWeightKg * quantity).toLocaleString("en-IN")} kg •{" "}
                          {product.supplier.name}
                        </p>

                        {/* Stepper & Line Total */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-slate-300 rounded-lg bg-white text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: product.id,
                                    quantity: quantity - 1,
                                  }),
                                )
                              }
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-100 font-bold"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 font-bold text-[#1F2937]">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(
                                  updateQuantity({
                                    productId: product.id,
                                    quantity: quantity + 1,
                                  }),
                                )
                              }
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-100 font-bold"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="text-xs font-black text-[#1F2937]">
                              ₹{(product.price * quantity).toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Price Breakdown */}
              {items.length > 0 && (
                <div className="border-t border-slate-200 pt-3.5 space-y-2 text-xs text-[#6B7280]">
                  <div className="flex justify-between">
                    <span>Materials Subtotal</span>
                    <span className="font-bold text-[#1F2937]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Yard Transport &amp; Freight</span>
                    <span className="text-[#086B3A] font-bold">
                      {subtotal > 5000 ? "FREE (Orders > ₹5,000)" : "₹250"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18% - 28% Included)</span>
                    <span className="text-slate-600">Included in Item Rates</span>
                  </div>
                </div>
              )}
            </div>

            {/* Drawer Bottom Bar */}
            {items.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#6B7280] block font-medium">
                      Total Payable Amount:
                    </span>
                    <span className="text-xl font-black text-[#1F2937]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#086B3A] font-bold bg-[#D1F0DF] border border-emerald-300 px-2.5 py-1 rounded-full">
                    GST Tax Invoice Claimable
                  </span>
                </div>

                <button
                  type="button"
                  disabled={hasMixedSuppliers || selectedCount === 0}
                  onClick={handleCheckout}
                  className="w-full py-3.5 bg-[#086B3A] hover:bg-[#06522c] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center space-x-2"
                >
                  <span>
                    {selectedCount === 0
                      ? "Select at Least One Item to Checkout"
                      : "Proceed to Site Delivery Details"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
