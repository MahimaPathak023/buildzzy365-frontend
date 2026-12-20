import React, { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
} from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { getSafeReturnPath, getStateEmail } from "./routeUtils";
import { useCustomerSession } from "./useCustomerSession";
import { isMockAuthEnabled } from "../../services/authConfig";
import { startRealLogin } from "../../services/authAdapter";
import {
  isMockAuthApiError,
  mockResendVerificationCode,
  mockVerifyEmail,
} from "../../services/mockAuthClient";

const verifySchema = z.object({
  email: z.string().trim().email("Enter the registered email address."),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code."),
});

type VerifyFormValues = z.infer<typeof verifySchema>;

export const VerifyEmailPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refetch } = useCustomerSession();
  const mockMode = isMockAuthEnabled();

  const initialEmail =
    getStateEmail(location.state) || searchParams.get("email") || "";
  const returnTo = getSafeReturnPath(location.state, "/dashboard");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      email: initialEmail,
      code: "",
    },
  });

  const onMockSubmit = async (values: VerifyFormValues) => {
    setSubmitError(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      await mockVerifyEmail(values.email, values.code);
      await refetch();
      navigate(returnTo, { replace: true });
    } catch (error) {
      if (isMockAuthApiError(error)) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to verify code right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    const email = getValues("email").trim();
    if (!email) {
      setSubmitError("Enter your email address before requesting a new code.");
      return;
    }

    setSubmitError(null);
    setInfoMessage(null);
    setIsResending(true);

    try {
      const res = await mockResendVerificationCode(email);
      setInfoMessage(res.message);
    } catch (error) {
      if (isMockAuthApiError(error)) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Could not resend the verification code.");
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email address"
      subtitle="Enter the 6-digit verification code to activate your customer account."
      footer={
        <div className="flex items-center justify-between gap-2">
          <span>Already verified?</span>
          <Link
            to="/login"
            state={location.state}
            className="font-bold text-[#086B3A] hover:underline"
          >
            Back to Sign In →
          </Link>
        </div>
      }
    >
      {mockMode ? (
        <div className="space-y-4">
          {submitError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-[#D1F0DF]/50 px-4 py-3 text-xs text-[#086B3A] flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onMockSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="verify-email"
                className="block text-xs font-bold text-[#1F2937] mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="verify-email"
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                  placeholder="you@example.com"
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
                htmlFor="verify-code"
                className="block text-xs font-bold text-[#1F2937] mb-1.5"
              >
                Verification code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  {...register("code")}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm font-mono tracking-widest text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                />
              </div>
              {errors.code && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {errors.code.message}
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
                  <span>Verifying…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify &amp; Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="text-[#6B7280]">
              Dev test code: <code className="font-mono font-bold text-[#1F2937]">123456</code>
            </span>
            <button
              type="button"
              onClick={() => void handleResend()}
              disabled={isResending}
              className="font-bold text-[#F97316] hover:underline disabled:opacity-60"
            >
              {isResending ? "Sending…" : "Resend code"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Email verification is completed directly inside the secure Cognito authentication portal.
          </p>
          <button
            type="button"
            onClick={() => startRealLogin()}
            className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </AuthLayout>
  );
};
