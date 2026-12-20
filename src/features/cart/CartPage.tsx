import React from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  PackageCheck,
  Plus,
  ShoppingCart,
  Store,
  Trash2,
} from "lucide-react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { CartDrawer } from "./CartDrawer";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
  clearCart,
  removeFromCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartSupplier,
  selectHasMixedSuppliers,
  toggleSelectItem,
  updateQuantity,
} from "./cartSlice";

export const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const cartSupplier = useAppSelector(selectCartSupplier);
  const hasMixedSuppliers = useAppSelector(selectHasMixedSuppliers);
  const selectedCount = items.filter((item) => item.selected).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      <Header />
      <CategoryNav />

      <main className="flex-1 max-w-5xl mx-auto px-4 md:px-8 py-6 w-full pb-24 md:pb-12 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086B3A] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
            <h1 className="text-2xl font-black text-[#1F2937] flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-[#086B3A]" />
              <span>Materials Cart ({items.length})</span>
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="text-xs font-bold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl border border-red-200 transition-colors"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-xs">
            <PackageCheck className="w-12 h-12 text-slate-300 mx-auto" />
            <h2 className="text-base font-black text-[#1F2937]">
              Your Materials Cart is Empty
            </h2>
            <p className="text-xs text-[#6B7280] max-w-md mx-auto">
              Browse verified local yards for cement, TMT steel, bricks, tiles, and plumbing supplies.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-5 py-2.5 text-xs font-bold text-white"
            >
              Browse Catalog
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-6 items-start">
            <div className="space-y-3">
              {cartSupplier && (
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex items-center gap-2 text-xs">
                  <Store className="w-4 h-4 text-[#086B3A]" />
                  <span className="font-bold text-[#1F2937]">
                    {hasMixedSuppliers
                      ? "Multiple supplier yards detected — keep one yard per order"
                      : `Fulfilling Yard: ${cartSupplier.name}`}
                  </span>
                </div>
              )}

              {items.map(({ product, quantity, selected }) => (
                <div
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-xs"
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => dispatch(toggleSelectItem(product.id))}
                    className="w-4 h-4 rounded text-[#086B3A] focus:ring-[#086B3A]"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-sm font-bold text-[#1F2937] truncate">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#6B7280]">
                      ₹{product.price.toLocaleString("en-IN")} / {product.unit} •{" "}
                      {product.supplier.name}
                    </p>
                  </div>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-slate-50">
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
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold">{quantity}</span>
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
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-right w-24 shrink-0">
                    <p className="text-sm font-black text-[#1F2937]">
                      ₹{(product.price * quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(product.id))}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <h2 className="text-sm font-black text-[#1F2937] border-b border-slate-100 pb-3">
                Order Summary
              </h2>
              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <span>Selected items</span>
                <span className="font-bold text-[#1F2937]">{selectedCount}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-[#6B7280]">Subtotal</span>
                <span className="text-xl font-black text-[#1F2937]">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <button
                type="button"
                disabled={hasMixedSuppliers || selectedCount === 0}
                onClick={() => navigate("/checkout")}
                className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </main>

      <CartDrawer />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};
