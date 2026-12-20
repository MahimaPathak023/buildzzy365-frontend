import React from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  Clock,
  LogOut,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Store,
  UserCheck,
} from "lucide-react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { CartDrawer } from "../cart/CartDrawer";
import { getRecentOrders } from "../checkout/orderStorage";
import { SESSION_POLICY } from "../../services/authConfig";
import { useCustomerLogout, useCustomerSession } from "./useCustomerSession";

export const CustomerDashboardPage: React.FC = () => {
  const { customer, isMockMode, refetch, isFetching } = useCustomerSession();
  const { logout, isLoggingOut, logoutError } = useCustomerLogout();
  const recentOrders = getRecentOrders(customer?.userId);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      <Header />
      <CategoryNav />

      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 py-6 w-full pb-24 md:pb-12 space-y-6">
        {/* Welcome Header */}
        <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#D1F0DF] border border-emerald-300 text-[#086B3A] flex items-center justify-center shrink-0">
              <UserCheck className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black text-[#1F2937]">
                  Customer Dashboard
                </h1>
                {isMockMode && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                    Mock Auth (Dev)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B7280] truncate mt-0.5">
                {customer?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#1F2937] flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#086B3A] ${
                  isFetching ? "animate-spin" : ""
                }`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => void logout().catch(() => undefined)}
              disabled={isLoggingOut}
              className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isLoggingOut ? "Signing out…" : "Sign Out"}</span>
            </button>
          </div>
        </section>

        {logoutError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{logoutError}</span>
          </div>
        )}

        {/* Quick Actions */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/products"
            className="rounded-2xl bg-white border border-slate-200 hover:border-[#086B3A] p-5 shadow-xs transition-colors group"
          >
            <Store className="w-6 h-6 text-[#086B3A] mb-3" />
            <h2 className="text-sm font-black text-[#1F2937] group-hover:text-[#086B3A]">
              Browse Materials
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Explore cement, steel, bricks, and site supplies from local yards.
            </p>
          </Link>

          <Link
            to="/checkout"
            className="rounded-2xl bg-white border border-slate-200 hover:border-[#086B3A] p-5 shadow-xs transition-colors group"
          >
            <ShoppingCart className="w-6 h-6 text-[#F97316] mb-3" />
            <h2 className="text-sm font-black text-[#1F2937] group-hover:text-[#086B3A]">
              Site Checkout
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Complete your single-yard order and schedule mini-truck delivery.
            </p>
          </Link>

          <Link
            to="/orders"
            className="rounded-2xl bg-white border border-slate-200 hover:border-[#086B3A] p-5 shadow-xs transition-colors group"
          >
            <Package className="w-6 h-6 text-[#086B3A] mb-3" />
            <h2 className="text-sm font-black text-[#1F2937] group-hover:text-[#086B3A]">
              Track Orders
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Monitor live dispatch status for your submitted material orders.
            </p>
          </Link>
        </section>

        <Link to="/supplier/onboarding" className="inline-flex text-sm font-bold text-[#086B3A] hover:underline">Become a supplier or manage your supplier account →</Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-6 items-start">
          {/* Recent Orders */}
          <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-black text-[#1F2937] flex items-center gap-2">
                <Package className="w-4 h-4 text-[#086B3A]" />
                <span>Recent Orders</span>
              </h2>
              <Link
                to="/orders"
                className="text-xs font-bold text-[#086B3A] hover:underline"
              >
                View tracker →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-6 text-center space-y-2">
                <p className="text-xs font-bold text-[#1F2937]">
                  No orders placed yet in this browser
                </p>
                <p className="text-[11px] text-[#6B7280]">
                  Browse verified stockists and add materials to your cart to get started.
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-4 py-2 text-xs font-bold text-white mt-1"
                >
                  Shop Catalog
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentOrders.slice(0, 5).map((order) => (
                  <Link
                    key={order.orderId}
                    to={`/orders/${encodeURIComponent(order.orderId)}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 hover:border-[#086B3A] px-4 py-3 text-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-bold text-[#1F2937] truncate">
                        {order.orderId}
                      </p>
                      {order.deliveryCity && (
                        <p className="text-[11px] text-[#6B7280]">
                          {order.deliveryCity}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#D1F0DF] text-[#086B3A] shrink-0">
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Account & Session Profile */}
          <aside className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-[#1F2937] flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-4 h-4 text-[#086B3A]" />
              <span>Account Profile</span>
            </h2>

            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[#6B7280]">
                  Email
                </dt>
                <dd className="mt-0.5 font-semibold text-[#1F2937] break-all">
                  {customer?.email}
                </dd>
              </div>

              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[#6B7280]">
                  Customer ID (UUID)
                </dt>
                <dd
                  data-testid="dashboard-user-id"
                  className="mt-0.5 font-mono text-[11px] text-[#1F2937] break-all bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5"
                >
                  {customer?.userId}
                </dd>
              </div>

              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wide text-[#6B7280]">
                  Roles
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {customer?.roles.map((role) => (
                    <span
                      key={role}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#D1F0DF] text-[#086B3A] border border-emerald-200"
                    >
                      {role}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-[#6B7280]">
              <Clock className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <p>
                Session expires after{" "}
                <strong className="text-[#1F2937]">
                  {SESSION_POLICY.idleTimeoutMinutes} minutes idle
                </strong>{" "}
                or{" "}
                <strong className="text-[#1F2937]">
                  {SESSION_POLICY.absoluteTimeoutHours} hours total
                </strong>
                .
              </p>
            </div>
          </aside>
        </div>
      </main>

      <CartDrawer />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};
