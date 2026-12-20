import React from "react";
import { Link } from "react-router";
import { ShieldCheck, ArrowLeft, FlaskConical } from "lucide-react";
import { isMockAuthEnabled } from "../../services/authConfig";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = "max-w-md",
}) => {
  const mockMode = isMockAuthEnabled();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1F2937] flex flex-col antialiased">
      {/* Compact Branded Top Bar */}
      <header className="w-full bg-white border-b border-slate-200 px-4 md:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center space-x-2.5 select-none">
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
                Customer Portal
              </span>
            </div>
          </Link>

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086B3A] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalog</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        {mockMode && (
          <div className={`${maxWidthClass} w-full mb-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 flex items-center gap-2.5 text-[11px] text-amber-900`}>
            <FlaskConical className="w-4 h-4 text-[#F97316] shrink-0" />
            <span>
              <strong>Development Mock Auth Mode:</strong> Simulated cookie sessions via MSW. Never enabled in production builds.
            </span>
          </div>
        )}

        <div
          className={`${maxWidthClass} w-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden`}
        >
          <div className="px-6 pt-6 pb-4 border-b border-slate-100">
            <h1 className="text-xl font-black text-[#1F2937]">{title}</h1>
            <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="p-6">{children}</div>

          {footer && (
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-xs text-[#6B7280]">
              {footer}
            </div>
          )}
        </div>

        <p className="mt-6 text-[11px] text-[#6B7280] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#086B3A]" />
          <span>Protected by server-side cookie sessions (no browser tokens)</span>
        </p>
      </main>
    </div>
  );
};
