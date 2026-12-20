import React, { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Check, ShoppingCart, ShieldCheck } from "lucide-react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { CartDrawer } from "../cart/CartDrawer";
import { useMarketplaceProducts } from "../../hooks/useMarketplaceProducts";
import { useAppDispatch } from "../../hooks";
import { addToCart } from "../cart/cartSlice";

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { products, isLoading } = useMarketplaceProducts();
  const [justAdded, setJustAdded] = useState(false);

  const product = products.find(
    (entry) =>
      entry.id === id ||
      String(entry.orderItem?.productId ?? "") === id ||
      String(entry.orderItem?.supplierProductId ?? "") === id,
  );

  const handleAdd = () => {
    if (!product) return;
    dispatch(addToCart({ product, quantity: 1 }));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      <Header />
      <CategoryNav />

      <main className="flex-1 max-w-5xl mx-auto px-4 md:px-8 py-6 w-full pb-24 md:pb-12 space-y-5">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086B3A] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalog</span>
        </Link>

        {isLoading ? (
          <div className="rounded-3xl bg-white border border-slate-200 p-8 animate-pulse space-y-4">
            <div className="h-6 w-64 bg-slate-200 rounded" />
            <div className="h-4 w-full max-w-lg bg-slate-100 rounded" />
            <div className="h-10 w-40 bg-slate-200 rounded-xl" />
          </div>
        ) : !product ? (
          <section className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3 shadow-xs">
            <h1 className="text-lg font-black text-[#1F2937]">
              Product Not Found
            </h1>
            <p className="text-xs text-[#6B7280]">
              We could not locate product ID <span className="font-mono">{id}</span> in the active catalog.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-5 py-2.5 text-xs font-bold text-white"
            >
              Browse All Materials
            </Link>
          </section>
        ) : (
          <section className="rounded-3xl bg-white border border-slate-200 p-6 md:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#D1F0DF] text-[#086B3A]">
                  {product.categoryName}
                </span>
                <h1 className="text-2xl font-black text-[#1F2937]">
                  {product.name}
                </h1>
                <p className="text-xs text-[#6B7280]">
                  Brand: {product.brand} • Supplier Yard: {product.supplier.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-[#1F2937]">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-[#6B7280]">per {product.unit}</p>
              </div>
            </div>

            <p className="text-sm text-[#1F2937] leading-relaxed">
              {product.fullDescription || product.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleAdd}
                className="px-6 py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold flex items-center gap-2 transition-colors"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>
              <span className="text-xs text-[#6B7280] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#086B3A]" />
                <span>Verified local yard dispatch</span>
              </span>
            </div>
          </section>
        )}
      </main>

      <CartDrawer />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};
