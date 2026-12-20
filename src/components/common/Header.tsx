import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Search,
  ShoppingCart,
  MapPin,
  User,
  ChevronDown,
  Building2,
  Percent,
  Truck,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { useCustomerSession } from "../../features/auth/useCustomerSession";
import { selectCartCount, setCartOpen } from "../../features/cart/cartSlice";
import { selectLocation, setLocation } from "../../features/location/locationSlice";
import { useNotification } from "./notifications";

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { notify } = useNotification();
  const { customer, isAuthenticated } = useCustomerSession();
  const displayName = customer ? customer.email.split("@")[0] : "";
  const cartCount = useAppSelector(selectCartCount);
  const location = useAppSelector(selectLocation);

  const [searchQuery, setSearchQuery] = useState("");
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [tempPincode, setTempPincode] = useState(location.pincode);
  const [tempCity, setTempCity] = useState(location.city);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/products");
    }
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setLocation({ city: tempCity, pincode: tempPincode }));
    setIsLocationModalOpen(false);
  };

  return (
    <>
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        {/* Top Announcement Bar */}
        <div className="bg-[#054425] text-[#D1F0DF] text-xs px-4 md:px-8 py-2 flex items-center justify-between border-b border-emerald-950">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[#F97316]">
              Construction Materials, Delivered Locally
            </span>
            <span className="text-emerald-200 hidden md:inline">
              — Direct from verified manufacturer stockists in your city
            </span>
          </div>
          <div className="hidden lg:flex items-center space-x-6 text-[11px] font-medium">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D1F0DF]" />
              100% Verified Local Suppliers
            </span>
            <span className="flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-[#F97316]" />
              Direct Factory Wholesale Rates
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#D1F0DF]" />
              Crane & Mini-Truck Site Delivery
            </span>
          </div>
        </div>

        {/* Main Header Strip */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
          
          {/* Logo & Hyperlocal PIN Code */}
          <div className="flex items-center space-x-4 md:space-x-6 shrink-0">
            <Link to="/" className="flex items-center space-x-2.5 cursor-pointer select-none">
              <div className="w-9 h-9 rounded-xl bg-[#D1F0DF] border border-emerald-300 flex items-center justify-center text-[#086B3A] shadow-xs">
                <svg
                  className="w-6 h-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#086B3A"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                  <path d="M19 6V3h-2v1.5" stroke="#F97316" strokeWidth="2.6" />
                </svg>
              </div>
              <div className="leading-none">
                <div className="text-xl font-black tracking-tight">
                  <span className="text-[#086B3A]">Buildzzy</span>
                  <span className="text-[#F97316]">365</span>
                </div>
                <span className="text-[9px] text-[#6B7280] font-medium tracking-wide">
                  Build Smarter. Source Local.
                </span>
              </div>
            </Link>

            {/* Deliver To Location Selector Button */}
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl cursor-pointer text-xs transition-colors text-left"
              title="Change Delivery Location"
            >
              <MapPin className="w-4 h-4 text-[#086B3A] shrink-0" />
              <div className="leading-tight">
                <div className="text-[9px] text-[#6B7280] font-medium">Deliver to Site</div>
                <div className="font-bold text-[#1F2937] flex items-center gap-1 text-[11px] md:text-xs">
                  <span>
                    {location.city}, {location.pincode}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
              </div>
            </button>
          </div>

          {/* Universal Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-xl hidden sm:block relative"
          >
            <div className="flex items-center border-2 border-[#086B3A] rounded-xl overflow-hidden bg-white shadow-2xs focus-within:ring-2 focus-within:ring-[#086B3A]/20 transition-all">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cement, TMT steel, red bricks, Asian Paints, PVC pipes..."
                className="w-full px-4 py-2 text-xs text-[#1F2937] placeholder-[#6B7280] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#086B3A] hover:bg-[#06522c] text-white px-5 py-2.5 transition-colors flex items-center justify-center font-bold"
                aria-label="Search Materials"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right Action Cluster */}
          <div className="flex items-center space-x-3 md:space-x-4 shrink-0">
            
            {/* Become a Supplier */}
            <button
              type="button"
              onClick={() => notify("Supplier onboarding is not available in this customer portal yet.")}
              className="hidden lg:inline-flex text-xs font-bold text-[#086B3A] bg-[#D1F0DF]/60 hover:bg-[#D1F0DF] border border-emerald-300 px-3.5 py-2 rounded-xl transition-colors items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5 text-[#086B3A]" />
              <span>Become a Supplier</span>
            </button>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => dispatch(setCartOpen(true))}
              className="relative p-2 text-[#1F2937] hover:text-[#086B3A] rounded-xl hover:bg-slate-50 flex items-center transition-colors"
              aria-label={`Shopping Cart with ${cartCount} items`}
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F97316] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Track Orders Link */}
            <Link
              to="/orders/latest"
              className="hidden md:flex items-center space-x-1.5 text-xs font-semibold text-[#1F2937] hover:text-[#086B3A] bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl transition-colors"
            >
              <Truck className="w-4 h-4 text-[#086B3A]" />
              <span>Orders</span>
            </Link>

            {/* Account / Sign In Link */}
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold text-[#1F2937] hover:text-[#086B3A] bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl transition-colors"
            >
              <User className="w-4 h-4 text-[#6B7280]" />
              <span className="max-w-28 truncate">
                {isAuthenticated ? displayName || "Account" : "Sign In"}
              </span>
              {isAuthenticated && (
                <span className="w-2 h-2 rounded-full bg-[#086B3A]" aria-hidden="true" />
              )}
            </Link>
          </div>

        </div>

        {/* Mobile Search Bar Row (Visible on small screens) */}
        <div className="sm:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cement, steel, bricks..."
              className="w-full bg-slate-100 border border-slate-200 text-xs px-8 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#086B3A]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-3" />
          </form>
        </div>
      </header>

      {/* LOCATION SELECTOR MODAL */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-[#086B3A]" />
                <h3 className="text-sm font-bold text-[#1F2937]">Select Site Delivery Location</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLocation} className="space-y-4 pt-4">
              <div>
                <label className="text-xs font-bold text-[#1F2937] block mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={tempCity}
                  onChange={(e) => setTempCity(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20 focus:border-[#086B3A]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1F2937] block mb-1">
                  Site PIN Code
                </label>
                <input
                  type="text"
                  value={tempPincode}
                  onChange={(e) => setTempPincode(e.target.value)}
                  placeholder="e.g. 560001, 560034"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20 focus:border-[#086B3A]"
                  required
                />
                <p className="text-[10px] text-[#6B7280] mt-1">
                  Delivery lead time, truck transport rates, and stockist yards are calculated from this PIN code.
                </p>
              </div>

              <div className="pt-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#086B3A] hover:bg-[#06522c] rounded-xl shadow-xs"
                >
                  Save Location
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
