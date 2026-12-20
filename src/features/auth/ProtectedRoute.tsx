import React from "react";
import { Navigate, useLocation } from "react-router";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { useCustomerSession } from "./useCustomerSession";
import { AccountUnavailablePage } from "./AccountUnavailablePage";
import { AuthLayout } from "./AuthLayout";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();
  const {
    isLoading,
    isAuthenticated,
    isUnauthenticated,
    isAccountUnavailable,
    isServerError,
    errorStatus,
    refetch,
  } = useCustomerSession();

  if (isLoading) {
    return (
      <div
        className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4"
        role="status"
        aria-live="polite"
      >
        <div className="bg-white border border-slate-200 rounded-3xl px-8 py-6 shadow-xs flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-[#086B3A] animate-spin" />
          <div className="text-left">
            <p className="text-sm font-black text-[#1F2937]">
              Checking your session…
            </p>
            <p className="text-[11px] text-[#6B7280]">
              Verifying your customer account with Buildzzy365
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isAccountUnavailable) {
    return <AccountUnavailablePage />;
  }

  if (isServerError) {
    return (
      <AuthLayout
        title="Unable to verify your session"
        subtitle="We could not reach the authentication service. Your session has not been cleared."
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Temporary connection or server issue</p>
              <p className="mt-1 text-amber-800">
                {errorStatus
                  ? `Service responded with status: ${String(errorStatus)}.`
                  : "Please check your network connection and try again."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Session Check</span>
          </button>
        </div>
      </AuthLayout>
    );
  }

  if (isUnauthenticated || !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
