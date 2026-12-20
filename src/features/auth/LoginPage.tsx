import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
} from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { AccountUnavailablePage } from "./AccountUnavailablePage";
import { getSafeReturnPath } from "./routeUtils";
import { useCustomerSession } from "./useCustomerSession";
import { startRealLogin } from "../../services/authAdapter";
import {
  isMockAuthApiError,
  mockLogin,
} from "../../services/mockAuthClient";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    isAccountUnavailable,
    isServerError,
    isLoading: isSessionLoading,
    isMockMode,
    refetch,
  } = useCustomerSession();

  const returnTo = getSafeReturnPath(location.state, "/dashboard");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isSessionLoading && isAuthenticated) {
      navigate(returnTo, { replace: true });
    }
  }, [isAuthenticated, isSessionLoading, navigate, returnTo]);

  if (isAccountUnavailable) {
    return <AccountUnavailablePage />;
  }

  if (!isSessionLoading && isAuthenticated) {
    return <Navigate to={returnTo} replace />;
  }

  const onMockSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    setUnverifiedEmail(null);
    setIsSubmitting(true);

    try {
      await mockLogin(values.email, values.password);
      const meResult = await refetch();
      if (meResult.isError) {
        const status =
          meResult.error &&
          typeof meResult.error === "object" &&
          "status" in meResult.error
            ? (meResult.error as { status: unknown }).status
            : null;
        if (status === 403) {
          navigate("/account-unavailable", { replace: true });
          return;
        }
        setSubmitError(
          "Signed in, but we could not load your customer profile. Please try again.",
        );
        return;
      }

      navigate(returnTo, { replace: true });
    } catch (error) {
      if (isMockAuthApiError(error)) {
        if (error.code === "EMAIL_NOT_VERIFIED") {
          setUnverifiedEmail(values.email.trim().toLowerCase());
        }
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to sign in right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to your customer account"
      subtitle={
        returnTo === "/checkout"
          ? "Sign in to continue to site delivery checkout."
          : "Manage site orders, track deliveries, and place bulk material requests."
      }
      footer={
        isMockMode ? (
          <div className="flex items-center justify-between gap-2">
            <span>New to Buildzzy365?</span>
            <Link
              to="/register"
              state={location.state}
              className="font-bold text-[#086B3A] hover:underline"
            >
              Create customer account →
            </Link>
          </div>
        ) : (
          <p className="text-center">
            New customers can create an account and verify their email on our secure sign-in portal.
          </p>
        )
      }
    >
      <div className="space-y-5">
        {isServerError && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Could not verify existing session</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-1 inline-flex items-center gap-1 font-bold text-[#086B3A] hover:underline"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry check</span>
              </button>
            </div>
          </div>
        )}

        {isMockMode ? (
          <>
            {submitError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
                {unverifiedEmail && (
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                    state={{ email: unverifiedEmail, from: returnTo }}
                    className="inline-flex items-center gap-1 font-bold text-[#086B3A] hover:underline"
                  >
                    <span>Verify your email now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onMockSubmit)}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-[#1F2937] mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                    placeholder="customer@example.test"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-[#1F2937] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    {...register("password")}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                  />
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] disabled:opacity-60 text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Dev-only helper box */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-[11px] text-[#6B7280]">
              <p className="font-bold text-[#1F2937]">
                Seeded development accounts
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setValue("email", "customer@example.test", { shouldValidate: true });
                    setValue("password", "Password123!", { shouldValidate: true });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-emerald-300 bg-[#D1F0DF]/60 text-[#086B3A] font-bold hover:bg-[#D1F0DF] transition-colors"
                >
                  Fill Active Customer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue("email", "unavailable@example.test", { shouldValidate: true });
                    setValue("password", "Password123!", { shouldValidate: true });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-bold hover:bg-amber-100 transition-colors"
                >
                  Fill 403 Unavailable Account
                </button>
              </div>
              <p>
                Password: <code className="font-mono text-[#1F2937]">Password123!</code> (stored in memory only).
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#6B7280] leading-relaxed">
              You will be redirected to Buildzzy365&apos;s secure identity provider to sign in or register. Your session is managed via HttpOnly server cookies.
            </p>
            <button
              type="button"
              onClick={() => startRealLogin()}
              className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue to Secure Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
};
