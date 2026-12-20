import React from "react";
import { Link } from "react-router";
import { LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { useLazyGetMeQuery } from "../../services/authApi";
import { AuthLayout } from "./AuthLayout";
import { useCustomerLogout } from "./useCustomerSession";

export const AccountUnavailablePage: React.FC = () => {
  // Use lazy query so mounting this screen after a 403 never triggers an
  // automatic refetch loop with ProtectedRoute / LoginPage.
  const [retryGetMe, { isFetching }] = useLazyGetMeQuery();
  const { logout, isLoggingOut } = useCustomerLogout();

  return (
    <AuthLayout
      title="Account unavailable"
      subtitle="You are signed in, but no active Buildzzy365 customer profile was found for this account."
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Customer profile is inactive or missing</p>
            <p className="text-amber-800 leading-relaxed">
              Please retry in a moment if your account was just created, or contact Buildzzy365 support at{" "}
              <a
                href="mailto:support@buildzzy365.com"
                className="font-bold underline"
              >
                support@buildzzy365.com
              </a>
              .
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => void retryGetMe()}
            disabled={isFetching}
            className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Retry Profile Check</span>
          </button>

          <button
            type="button"
            onClick={() => void logout().catch(() => undefined)}
            disabled={isLoggingOut}
            className="w-full py-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-60 text-red-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{isLoggingOut ? "Signing out…" : "Sign Out"}</span>
          </button>

          <Link
            to="/products"
            className="block w-full text-center py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#1F2937] hover:bg-slate-50 transition-colors"
          >
            Continue Browsing Catalog
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};
