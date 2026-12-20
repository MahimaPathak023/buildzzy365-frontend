import React from "react";
import { Link, useLocation } from "react-router";
import { Home, Grid, ShoppingCart, Truck, User } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { useCustomerSession } from "../../features/auth/useCustomerSession";
import { selectCartCount, setCartOpen } from "../../features/cart/cartSlice";
import { getLatestRecentOrder } from "../../features/checkout/orderStorage";

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useCustomerSession();
  const cartCount = useAppSelector(selectCartCount);
  const latestOrder = getLatestRecentOrder();

  const isHome = location.pathname === "/";
  const isCatalog = location.pathname === "/products";
  const isOrders = location.pathname.startsWith("/orders");

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 py-2 px-3 flex items-center justify-around text-[10px] font-semibold text-[#6B7280] shadow-lg select-none">
      {/* Home */}
      <Link
        to="/"
        className={`flex flex-col items-center transition-colors ${
          isHome ? "text-[#086B3A] font-bold" : "hover:text-[#1F2937]"
        }`}
      >
        <Home className={`w-5 h-5 ${isHome ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
        <span className="mt-0.5">Home</span>
      </Link>

      {/* Catalog */}
      <Link
        to="/products"
        className={`flex flex-col items-center transition-colors ${
          isCatalog ? "text-[#086B3A] font-bold" : "hover:text-[#1F2937]"
        }`}
      >
        <Grid className={`w-5 h-5 ${isCatalog ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
        <span className="mt-0.5">Catalog</span>
      </Link>

      {/* Cart Drawer Trigger */}
      <button
        type="button"
        onClick={() => dispatch(setCartOpen(true))}
        className="flex flex-col items-center hover:text-[#1F2937] relative transition-colors"
      >
        <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
        {cartCount > 0 && (
          <span className="absolute -top-1 right-2 bg-[#F97316] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        )}
        <span className="mt-0.5">Cart</span>
      </button>

      {/* Orders / Live Tracking */}
      <Link
        to={
          latestOrder
            ? `/orders/${encodeURIComponent(latestOrder.orderId)}`
            : "/orders/latest"
        }
        className={`flex flex-col items-center transition-colors ${
          isOrders ? "text-[#086B3A] font-bold" : "hover:text-[#1F2937]"
        }`}
      >
        <Truck className={`w-5 h-5 ${isOrders ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
        <span className="mt-0.5">Orders</span>
      </Link>

      {/* Account */}
      <Link
        to={isAuthenticated ? "/dashboard" : "/login"}
        className={`flex flex-col items-center relative transition-colors ${
          location.pathname === "/dashboard" || location.pathname === "/login"
            ? "text-[#086B3A] font-bold"
            : "hover:text-[#1F2937]"
        }`}
      >
        <User className="w-5 h-5 stroke-[1.8]" />
        {isAuthenticated && (
          <span
            className="absolute top-0 right-1.5 w-2 h-2 rounded-full bg-[#086B3A]"
            aria-hidden="true"
          />
        )}
        <span className="mt-0.5">{isAuthenticated ? "Account" : "Sign In"}</span>
      </Link>
    </nav>
  );
};
