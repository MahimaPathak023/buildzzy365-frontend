import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { AuthLayout } from "./AuthLayout";
import { getSafeReturnPath } from "./routeUtils";
import { isMockAuthEnabled } from "../../services/authConfig";
import { startRealLogin } from "../../services/authAdapter";
import {
  isMockAuthApiError,
  mockRegister,
} from "../../services/mockAuthClient";

const registerSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mockMode = isMockAuthEnabled();
  const returnTo = getSafeReturnPath(location.state, "/dashboard");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onMockSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await mockRegister(values.email, values.password);
      navigate(`/verify-email?email=${encodeURIComponent(result.email)}`, {
        state: { email: result.email, from: returnTo },
      });
    } catch (error) {
      if (isMockAuthApiError(error)) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Unable to complete registration. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create a customer account"
      subtitle="Register with your email to order construction materials and track site deliveries."
      footer={
        <div className="flex items-center justify-between gap-2">
          <span>Already have an account?</span>
          <Link
            to="/login"
            state={location.state}
            className="font-bold text-[#086B3A] hover:underline"
          >
            Sign in →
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

          <form
            onSubmit={handleSubmit(onMockSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-bold text-[#1F2937] mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="register-email"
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
                htmlFor="register-password"
                className="block text-xs font-bold text-[#1F2937] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  {...register("password")}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-bold text-[#1F2937] mb-1.5"
              >
                Confirm password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  id="register-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  {...register("confirmPassword")}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {errors.confirmPassword.message}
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
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-[#6B7280] bg-slate-50 border border-slate-200 rounded-xl p-3">
            After submitting, you will verify your email using development code{" "}
            <strong className="font-mono text-[#1F2937]">123456</strong>. Mock
            passwords are never persisted to browser storage.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#6B7280] leading-relaxed">
            Customer registration and email verification are handled by our secure Cognito authentication portal.
          </p>
          <button
            type="button"
            onClick={() => startRealLogin()}
            className="w-full py-3 rounded-xl bg-[#086B3A] hover:bg-[#06522c] text-white text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue to Registration</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </AuthLayout>
  );
};
