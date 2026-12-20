import React, { useEffect } from "react";
import { Link } from "react-router";
import { CheckCircle2, ArrowRight, Store } from "lucide-react";
import { useAppDispatch } from "../../hooks";
import { authApi } from "../../services/authApi";
import { supplierApi } from "../../services/supplierApi";
import { clearOrderDraft } from "../checkout/orderSlice";
import { AuthLayout } from "./AuthLayout";

export const SignedOutPage: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Clear cached customer session and checkout draft after leaving protected
    // routes so no stale user data remains and ProtectedRoute never races to /login.
    dispatch(authApi.util.resetApiState());
    dispatch(supplierApi.util.resetApiState());
    dispatch(clearOrderDraft());
  }, [dispatch]);

  return (
    <AuthLayout
      title="You are signed out"
      subtitle="Your Buildzzy365 customer session has been ended safely."
    >
      <div className="space-y-5 text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#D1F0DF] border border-emerald-300 text-[#086B3A] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <p className="text-xs text-[#6B7280] leading-relaxed">
          You can continue browsing construction materials anonymously, or sign back in anytime to manage orders and site deliveries.
        </p>

        <div className="space-y-2.5">
          <Link
            to="/login"
            className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <span>Sign In Again</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/products"
            className="w-full py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-[#1F2937] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Store className="w-4 h-4 text-[#086B3A]" />
            <span>Continue Browsing Catalog</span>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};
