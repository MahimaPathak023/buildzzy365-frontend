import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Store,
  Truck,
} from "lucide-react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { CartDrawer } from "../cart/CartDrawer";
import { useGetOrderQuery } from "../../services/orderApi";
import { normalizeApiError } from "../../services/apiErrors";
import { useCustomerSession } from "../auth/useCustomerSession";
import type { OrderDetailsResponse, OrderStatus } from "../../types/api";
import {
  getLatestRecentOrder,
  getRecentOrderById,
  getRecentOrders,
  saveRecentOrder,
} from "./orderStorage";

const TERMINAL_STATUSES = new Set<OrderStatus>([
  "DELIVERED",
  "COMPLETED",
  "CANCELLED",
  "RETURNED",
  "FAILED",
  "REFUNDED",
]);

const EXCEPTION_STATUSES = new Set<OrderStatus>([
  "CANCELLED",
  "RETURNED",
  "FAILED",
  "REFUNDED",
]);

const getTrackingStageIndex = (status: OrderStatus): number => {
  switch (status) {
    case "DELIVERED":
    case "COMPLETED":
      return 2;
    case "IN_TRANSIT":
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return 1;
    case "PENDING":
    case "CONFIRMED":
    case "PROCESSING":
    default:
      return 0;
  }
};

const formatStatusLabel = (status: OrderStatus): string =>
  status.replaceAll("_", " ");

const getStatusBadgeClasses = (status: OrderStatus): string => {
  if (status === "DELIVERED" || status === "COMPLETED") {
    return "bg-[#D1F0DF] text-[#086B3A] border-emerald-300";
  }
  if (
    status === "IN_TRANSIT" ||
    status === "SHIPPED" ||
    status === "OUT_FOR_DELIVERY"
  ) {
    return "bg-sky-100 text-sky-800 border-sky-300";
  }
  if (EXCEPTION_STATUSES.has(status)) {
    return "bg-red-100 text-red-800 border-red-300";
  }
  return "bg-amber-100 text-amber-800 border-amber-300";
};

export const OrderTrackingPage: React.FC = () => {
  const { orderId: rawOrderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { customer } = useCustomerSession();
  const [lookupId, setLookupId] = useState("");

  const routeOrderId = rawOrderId ? decodeURIComponent(rawOrderId) : "";
  const isLatestAlias = routeOrderId === "latest";

  const latestOrder = useMemo(
    () => getLatestRecentOrder(customer?.userId),
    [customer?.userId],
  );
  const resolvedOrderId = isLatestAlias
    ? (latestOrder?.orderId ?? "")
    : routeOrderId;

  const stateOrder = (location.state as { order?: OrderDetailsResponse } | null)
    ?.order;
  const cachedOrder = useMemo(() => {
    if (stateOrder && (!resolvedOrderId || stateOrder.orderId === resolvedOrderId)) {
      return stateOrder;
    }
    return resolvedOrderId
      ? getRecentOrderById(resolvedOrderId, customer?.userId)
      : undefined;
  }, [customer?.userId, resolvedOrderId, stateOrder]);

  const initialTerminal = cachedOrder
    ? TERMINAL_STATUSES.has(cachedOrder.status)
    : false;

  const {
    data: liveOrder,
    error: orderError,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetOrderQuery(resolvedOrderId, {
    skip: !resolvedOrderId,
    pollingInterval: initialTerminal ? 0 : 15000,
  });

  const normalizedOrderError = useMemo(
    () => (isError ? normalizeApiError(orderError) : null),
    [isError, orderError],
  );

  // Never show cached order details if the backend denies access (401/403).
  const isAuthDenied =
    normalizedOrderError?.kind === "UNAUTHENTICATED" ||
    normalizedOrderError?.kind === "FORBIDDEN";

  const activeOrder = useMemo<OrderDetailsResponse | undefined>(() => {
    if (isAuthDenied) return undefined;
    if (!liveOrder) return cachedOrder;
    return {
      ...cachedOrder,
      ...liveOrder,
      deliveryCity: liveOrder.deliveryCity ?? cachedOrder?.deliveryCity,
      deliveryAddress: liveOrder.deliveryAddress ?? cachedOrder?.deliveryAddress,
      supplierId: liveOrder.supplierId ?? cachedOrder?.supplierId,
      supplierName: liveOrder.supplierName ?? cachedOrder?.supplierName,
      items: liveOrder.items?.length ? liveOrder.items : cachedOrder?.items,
    };
  }, [cachedOrder, isAuthDenied, liveOrder]);

  useEffect(() => {
    if (activeOrder) {
      saveRecentOrder(activeOrder, customer?.userId);
    }
  }, [activeOrder, customer?.userId]);

  const recentOrders = useMemo(
    () => getRecentOrders(customer?.userId),
    [customer?.userId],
  );

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = lookupId.trim();
    if (!trimmed) return;
    setLookupId("");
    navigate(`/orders/${encodeURIComponent(trimmed)}`);
  };

  const currentStatus: OrderStatus = activeOrder?.status ?? "CONFIRMED";
  const stageIndex = getTrackingStageIndex(currentStatus);
  const isException = EXCEPTION_STATUSES.has(currentStatus);

  const stages = [
    {
      key: "CONFIRMED",
      title: currentStatus === "PENDING" ? "Pending Confirmation" : "Confirmed",
      description: "Yard received and verified material allocation",
      icon: CheckCircle2,
    },
    {
      key: "IN_TRANSIT",
      title: "In Transit",
      description: "Dispatched from supplier yard toward site",
      icon: Truck,
    },
    {
      key: "DELIVERED",
      title: "Delivered",
      description: "Materials handed over at construction site",
      icon: Package,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      <Header />
      <CategoryNav />

      <main className="flex-1 max-w-5xl mx-auto px-4 md:px-8 py-6 w-full pb-24 md:pb-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086B3A] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
            <h1 className="text-2xl font-black text-[#1F2937]">
              Live Order Tracking
            </h1>
            <p className="text-xs text-[#6B7280]">
              Monitor dispatch progress from supplier yard confirmation through site delivery.
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Track another Order ID..."
                className="bg-white border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-xs text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
              />
            </div>
            <button
              type="submit"
              className="bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
            >
              Track
            </button>
          </form>
        </div>

        {!resolvedOrderId ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-3 shadow-xs">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h2 className="text-base font-black text-[#1F2937]">
              No Recent Orders Found
            </h2>
            <p className="text-xs text-[#6B7280] max-w-md mx-auto">
              Place an order from your materials cart or enter an Order ID above to view live delivery status.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-5 py-2.5 text-xs font-bold text-white"
            >
              Browse Construction Materials
            </Link>
          </section>
        ) : isLoading && !activeOrder ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 space-y-4 animate-pulse">
            <div className="h-5 w-48 bg-slate-200 rounded" />
            <div className="h-4 w-72 bg-slate-100 rounded" />
            <div className="grid grid-cols-3 gap-4 pt-4">
              <div className="h-20 bg-slate-100 rounded-2xl" />
              <div className="h-20 bg-slate-100 rounded-2xl" />
              <div className="h-20 bg-slate-100 rounded-2xl" />
            </div>
          </section>
        ) : isError && !activeOrder ? (
          <section className="rounded-3xl border border-red-200 bg-white p-8 text-center space-y-3 shadow-xs">
            <AlertTriangle className="w-10 h-10 text-red-600 mx-auto" />
            <h2 className="text-base font-black text-[#1F2937]">
              {normalizedOrderError?.kind === "FORBIDDEN"
                ? "Access Denied"
                : normalizedOrderError?.kind === "UNAUTHENTICATED"
                  ? "Session Expired"
                  : normalizedOrderError?.kind === "NOT_FOUND"
                    ? `Order ${resolvedOrderId} Not Found`
                    : `Could Not Load Order ${resolvedOrderId}`}
            </h2>
            <p className="text-xs text-[#6B7280] max-w-md mx-auto">
              {normalizedOrderError?.message ??
                "Verify the Order ID and your active session, then try fetching the latest status again."}
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              {normalizedOrderError?.kind === "UNAUTHENTICATED" ? (
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-4 py-2 text-xs font-bold text-white"
                >
                  <span>Sign In Again</span>
                </Link>
              ) : normalizedOrderError?.kind !== "FORBIDDEN" ? (
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-4 py-2 text-xs font-bold text-white"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              ) : null}
              <Link
                to="/products"
                className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-[#1F2937] hover:bg-slate-50"
              >
                Back to Catalog
              </Link>
            </div>
          </section>
        ) : activeOrder ? (
          <div className="space-y-5">
            {/* Status Header & Timeline Card */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#6B7280]">
                      Order ID:
                    </span>
                    <span className="text-sm font-black text-[#1F2937] font-mono">
                      {activeOrder.orderId}
                    </span>
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClasses(
                        currentStatus,
                      )}`}
                    >
                      {formatStatusLabel(currentStatus)}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    {activeOrder.message || "Order tracking synced with order service."}
                  </p>
                  {activeOrder.createdAt && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        Placed{" "}
                        {new Date(activeOrder.createdAt).toLocaleString("en-IN")}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-[#6B7280] block font-semibold">
                      {activeOrder.pricingCalculatedByBackend
                        ? "Backend-Calculated Total"
                        : "Order Total"}
                    </span>
                    <span
                      data-testid="order-backend-total"
                      className="text-xl font-black text-[#1F2937]"
                    >
                      ₹{activeOrder.totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-[#1F2937] disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#086B3A] ${
                        isFetching ? "animate-spin" : ""
                      }`}
                    />
                    <span>{isFetching ? "Refreshing…" : "Refresh"}</span>
                  </button>
                </div>
              </div>

              {isError && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 flex items-center justify-between gap-2">
                  <span>
                    Live polling could not reach the order service; showing the last recorded status.
                  </span>
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="font-bold underline shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {isException ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-center gap-3 text-xs text-red-800">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">
                      Order Status: {formatStatusLabel(currentStatus)}
                    </p>
                    <p className="mt-0.5 text-red-700">
                      {activeOrder.message ||
                        "Contact Buildzzy365 support or your fulfilling yard for assistance."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {stages.map((stage, index) => {
                    const isCompleted = index <= stageIndex;
                    const isCurrent = index === stageIndex;
                    const Icon = stage.icon;

                    return (
                      <div
                        key={stage.key}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isCompleted
                            ? "border-emerald-300 bg-[#D1F0DF]/35"
                            : "border-slate-200 bg-slate-50/70"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                              isCompleted
                                ? "bg-[#086B3A] text-white"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              isCurrent
                                ? "bg-[#086B3A] text-white"
                                : isCompleted
                                  ? "bg-[#D1F0DF] text-[#086B3A]"
                                  : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {isCurrent
                              ? "Current"
                              : isCompleted
                                ? "Completed"
                                : "Upcoming"}
                          </span>
                        </div>
                        <h3 className="text-xs font-black text-[#1F2937]">
                          {stage.title}
                        </h3>
                        <p className="text-[11px] text-[#6B7280] mt-0.5">
                          {stage.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Delivery & Line Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-[#1F2937] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#086B3A]" />
                  <span>Delivery &amp; Yard Details</span>
                </h2>
                <div className="space-y-2 text-xs text-[#6B7280]">
                  {activeOrder.supplierName && (
                    <div className="flex items-center gap-2 text-[#1F2937] font-bold">
                      <Store className="w-3.5 h-3.5 text-[#086B3A]" />
                      <span>Fulfilled by: {activeOrder.supplierName}</span>
                    </div>
                  )}
                  {(activeOrder.deliveryCity || activeOrder.deliveryAddress) && (
                    <p>
                      <span className="font-semibold text-[#1F2937]">
                        Site Address:
                      </span>{" "}
                      {[activeOrder.deliveryAddress, activeOrder.deliveryCity]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                  {!activeOrder.deliveryAddress && !activeOrder.supplierName && (
                    <p>
                      Order metadata will appear as updates sync from the order service.
                    </p>
                  )}
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-black text-[#1F2937] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#086B3A]" />
                  <span>Ordered Materials</span>
                </h2>
                {activeOrder.items && activeOrder.items.length > 0 ? (
                  <div className="space-y-2 text-xs">
                    {activeOrder.items.map((item) => (
                      <div
                        key={item.supplierProductId}
                        className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-b-0"
                      >
                        <div>
                          <p className="font-bold text-[#1F2937]">
                            {item.productName ??
                              `Supplier Item #${item.supplierProductId}`}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">
                            Qty: {item.quantity}
                            {item.unit ? ` ${item.unit}` : ""}
                          </p>
                        </div>
                        {typeof item.price === "number" && (
                          <span className="font-black text-[#1F2937]">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                    <p className="text-xs text-[#6B7280]">
                    Total billed amount: ₹
                    {activeOrder.totalAmount.toLocaleString("en-IN")}
                  </p>
                )}

                {(typeof activeOrder.subtotalAmount === "number" ||
                  typeof activeOrder.freightAmount === "number" ||
                  typeof activeOrder.taxAmount === "number") && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1 text-xs text-[#6B7280]">
                    {typeof activeOrder.subtotalAmount === "number" && (
                      <div className="flex justify-between">
                        <span>Materials Subtotal</span>
                        <span className="font-semibold text-[#1F2937]">
                          ₹{activeOrder.subtotalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                    {typeof activeOrder.freightAmount === "number" && (
                      <div className="flex justify-between">
                        <span>Freight &amp; Handling</span>
                        <span className="font-semibold text-[#1F2937]">
                          {activeOrder.freightAmount === 0
                            ? "FREE"
                            : `₹${activeOrder.freightAmount.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    )}
                    {typeof activeOrder.taxAmount === "number" && (
                      <div className="flex justify-between">
                        <span>GST (Calculated by Backend)</span>
                        <span className="font-semibold text-[#1F2937]">
                          ₹{activeOrder.taxAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1 border-t border-slate-100 text-[#1F2937] font-black">
                      <span>Final Total</span>
                      <span>₹{activeOrder.totalAmount.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                )}
              </section>
            </div>

            {recentOrders.length > 1 && (
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-xs font-black uppercase tracking-wider text-[#6B7280]">
                  Recent Orders in This Session
                </h2>
                <div className="flex flex-wrap gap-2">
                  {recentOrders.slice(0, 6).map((recent) => (
                    <Link
                      key={recent.orderId}
                      to={`/orders/${encodeURIComponent(recent.orderId)}`}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        recent.orderId === activeOrder.orderId
                          ? "bg-[#086B3A] text-white border-[#086B3A]"
                          : "bg-slate-50 text-[#1F2937] border-slate-200 hover:border-[#086B3A]"
                      }`}
                    >
                      {recent.orderId} • {formatStatusLabel(recent.status)}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : null}
      </main>

      <CartDrawer />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export const OrderConfirmationPage = OrderTrackingPage;
