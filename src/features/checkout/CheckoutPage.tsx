import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Store,
  Truck,
  UserCheck,
} from "lucide-react";
import { z } from "zod";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { CartDrawer } from "../cart/CartDrawer";
import { useNotification } from "../../components/common/notifications";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { normalizeApiError } from "../../services/apiErrors";
import { useCreateOrderMutation } from "../../services/orderApi";
import type {
  NormalizedApiError,
  OrderDetailsResponse,
  PaymentMethod,
} from "../../types/api";
import { useCustomerSession } from "../auth/useCustomerSession";
import { clearCart, selectCartTotalWeightKg } from "../cart/cartSlice";
import { selectLocation } from "../location/locationSlice";
import {
  clearOrderDraft,
  selectCreateOrderPayload,
  selectIsSingleSupplierOrder,
  selectOrderItems,
  selectOrderSupplierId,
  selectOrderSupplierName,
  selectOrderTotal,
  setDeliveryDetails,
} from "./orderSlice";
import { saveRecentOrder } from "./orderStorage";

const checkoutSchema = z.object({
  deliveryCity: z.string().trim().min(2, "Enter the delivery city."),
  deliveryAddress: z
    .string()
    .trim()
    .min(10, "Enter a complete delivery address (at least 10 characters)."),
  paymentMethod: z.literal("COD"),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export const CheckoutPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const { notify } = useNotification();
  const { customer } = useCustomerSession();
  const location = useAppSelector(selectLocation);
  const items = useAppSelector(selectOrderItems);
  const supplierId = useAppSelector(selectOrderSupplierId);
  const supplierName = useAppSelector(selectOrderSupplierName);
  const isSingleSupplier = useAppSelector(selectIsSingleSupplierOrder);
  const estimatedSubtotal = useAppSelector(selectOrderTotal);
  const totalWeightKg = useAppSelector(selectCartTotalWeightKg);
  const payload = useAppSelector(selectCreateOrderPayload);
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [submitError, setSubmitError] = useState<NormalizedApiError | null>(null);
  // Synchronous ref guard prevents rapid double-click duplicate POST requests
  // before React flushes the disabled button state.
  const isSubmittingRef = useRef(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryCity: location.city,
      deliveryAddress: location.fullAddress,
      paymentMethod: "COD" satisfies PaymentMethod,
    },
  });

  const totalTons = (totalWeightKg / 1000).toFixed(2);

  const onSubmit = async (values: CheckoutForm) => {
    setSubmitError(null);

    if (payload.items.length === 0) {
      notify("Select API-backed items in your cart before checking out.", "error");
      return;
    }
    if (!isSingleSupplier) {
      setSubmitError({
        kind: "SUPPLIER_MISMATCH",
        status: 409,
        code: "SUPPLIER_MISMATCH",
        message:
          "Orders can only contain materials from one supplier yard. Remove items from other yards to continue.",
        validationErrors: [],
        fieldErrors: {},
        unavailableSupplierProductIds: [],
        priceChanges: [],
        isRetryable: false,
      });
      return;
    }

    dispatch(setDeliveryDetails(values));

    try {
      // Request intentionally omits customerId: backend derives identity from
      // the authenticated server-side cookie session.
      const order = await createOrder({
        items: payload.items,
        deliveryCity: values.deliveryCity,
        deliveryAddress: values.deliveryAddress,
        paymentMethod: values.paymentMethod,
        expectedPrices: payload.expectedPrices,
      }).unwrap();

      const detailedOrder: OrderDetailsResponse = {
        ...order,
        deliveryCity: values.deliveryCity,
        deliveryAddress: values.deliveryAddress,
        supplierId,
        supplierName,
        items: items.map((item) => ({
          supplierProductId: item.supplierProductId,
          productName: item.productName,
          unit: item.unit,
          price: item.price,
          quantity: item.quantity,
        })),
      };

      // Clear cart ONLY after backend confirms order creation.
      saveRecentOrder(detailedOrder, customer?.userId);
      dispatch(clearCart());
      dispatch(clearOrderDraft());
      notify(`Order ${order.orderId} submitted successfully.`, "success");
      navigate(`/orders/${encodeURIComponent(order.orderId)}`, {
        state: { order: detailedOrder },
      });
    } catch (error) {
      const normalized = normalizeApiError(error);
      setSubmitError(normalized);
      notify(normalized.message, "error");
    }
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmittingRef.current || isLoading) return;
    isSubmittingRef.current = true;
    void handleSubmit(onSubmit)(event).finally(() => {
      isSubmittingRef.current = false;
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      <Header />
      <CategoryNav />

      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 py-6 w-full pb-24 md:pb-12 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#086B3A] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Catalog</span>
            </Link>
            <h1 className="text-2xl font-black text-[#1F2937]">
              Site Delivery &amp; Order Checkout
            </h1>
            <p className="text-xs text-[#6B7280]">
              Your account identity is verified securely by the server session. Final pricing is calculated on order confirmation.
            </p>
          </div>

          {customer && (
            <div className="flex items-center gap-2 bg-[#D1F0DF]/60 border border-emerald-300 px-3.5 py-2 rounded-xl text-xs">
              <UserCheck className="w-4 h-4 text-[#086B3A]" />
              <div>
                <span className="text-[10px] text-[#6B7280] block leading-none">
                  Signed in customer
                </span>
                <span className="font-bold text-[#086B3A]">
                  {customer.email}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_24rem] gap-6 items-start">
          <form
            onSubmit={handleFormSubmit}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
            noValidate
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#086B3A]" />
                <h2 className="text-sm font-black text-[#1F2937]">
                  Delivery Details
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-[#6B7280] flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#086B3A]" />
                <span>Session-verified checkout</span>
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className={`rounded-2xl border px-4 py-3.5 text-xs space-y-2.5 ${
                  submitError.kind === "UNAUTHENTICATED" ||
                  submitError.kind === "PRICE_CHANGED"
                    ? "border-amber-300 bg-amber-50 text-amber-950"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {submitError.kind === "FORBIDDEN" ? (
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                  ) : (
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        submitError.kind === "UNAUTHENTICATED" ||
                        submitError.kind === "PRICE_CHANGED"
                          ? "text-[#F97316]"
                          : "text-red-700"
                      }`}
                    />
                  )}
                  <div className="space-y-1 flex-1">
                    <p className="font-bold">
                      {submitError.kind === "UNAUTHENTICATED"
                        ? "Session Expired"
                        : submitError.kind === "FORBIDDEN"
                          ? "Access Denied"
                          : submitError.kind === "PRODUCT_UNAVAILABLE"
                            ? "Product Unavailable"
                            : submitError.kind === "PRICE_CHANGED"
                              ? "Price Changed"
                              : submitError.kind === "SUPPLIER_MISMATCH"
                                ? "Supplier Mismatch"
                                : submitError.kind === "INVALID_QUANTITY"
                                  ? "Invalid Quantity"
                                  : submitError.kind === "SERVER" ||
                                      submitError.kind === "NETWORK"
                                    ? "Temporary Order Service Error"
                                    : "Order Could Not Be Submitted"}
                    </p>
                    <p className="leading-relaxed">{submitError.message}</p>

                    {submitError.unavailableSupplierProductIds.length > 0 && (
                      <p className="text-[11px] font-mono">
                        Unavailable item IDs:{" "}
                        {submitError.unavailableSupplierProductIds.join(", ")}
                      </p>
                    )}

                    {submitError.priceChanges.length > 0 && (
                      <ul className="mt-2 space-y-1 rounded-xl border border-amber-200 bg-white p-2.5 text-[11px]">
                        {submitError.priceChanges.map((change) => (
                          <li
                            key={String(change.supplierProductId)}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="font-semibold text-[#1F2937]">
                              {change.productName ??
                                `Item #${change.supplierProductId}`}
                            </span>
                            <span className="font-mono">
                              {typeof change.previousPrice === "number"
                                ? `₹${change.previousPrice.toLocaleString("en-IN")} → `
                                : ""}
                              <strong>
                                ₹{change.currentPrice.toLocaleString("en-IN")}
                              </strong>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {submitError.validationErrors.length > 0 && (
                      <ul className="list-disc list-inside text-[11px] space-y-0.5 pt-1">
                        {submitError.validationErrors.map((errMsg, index) => (
                          <li key={index}>{errMsg}</li>
                        ))}
                      </ul>
                    )}

                    <p className="text-[11px] opacity-80 pt-0.5">
                      Your cart items have been preserved.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pl-6">
                  {submitError.kind === "UNAUTHENTICATED" && (
                    <Link
                      to="/login"
                      state={{ from: routerLocation }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-3.5 py-2 text-[11px] font-bold text-white"
                    >
                      <span>Sign In Again</span>
                    </Link>
                  )}

                  {(submitError.kind === "PRODUCT_UNAVAILABLE" ||
                    submitError.kind === "SUPPLIER_MISMATCH" ||
                    submitError.kind === "PRICE_CHANGED" ||
                    submitError.kind === "INVALID_QUANTITY") && (
                    <Link
                      to="/cart"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-[11px] font-bold text-[#1F2937]"
                    >
                      <span>Review Cart</span>
                    </Link>
                  )}

                  {submitError.isRetryable && (
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-3.5 py-2 text-[11px] font-bold text-white disabled:opacity-60"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Try Submitting Again</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <label className="block text-xs font-bold text-[#1F2937]">
                Delivery City
                <input
                  {...register("deliveryCity")}
                  placeholder="e.g. Bangalore"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                />
                {errors.deliveryCity && (
                  <span className="mt-1 block text-xs font-medium text-red-700">
                    {errors.deliveryCity.message}
                  </span>
                )}
              </label>

              <label className="block text-xs font-bold text-[#1F2937]">
                Full Site Delivery Address
                <textarea
                  {...register("deliveryAddress")}
                  rows={3}
                  placeholder="Plot/Site number, street, landmark, PIN code"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-normal text-[#1F2937] focus:border-[#086B3A] focus:outline-none focus:ring-2 focus:ring-[#086B3A]/20"
                />
                {errors.deliveryAddress && (
                  <span className="mt-1 block text-xs font-medium text-red-700">
                    {errors.deliveryAddress.message}
                  </span>
                )}
              </label>

              <fieldset className="space-y-1.5">
                <legend className="text-xs font-bold text-[#1F2937]">
                  Payment Method
                </legend>
                <label className="flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-[#D1F0DF]/30 px-3.5 py-2.5 text-xs font-bold text-[#1F2937]">
                  <input
                    type="radio"
                    value="COD"
                    {...register("paymentMethod")}
                    className="text-[#086B3A] focus:ring-[#086B3A]"
                  />
                  <span>Cash on Site Delivery (COD)</span>
                </label>
              </fieldset>
            </div>

            <button
              type="submit"
              disabled={isLoading || items.length === 0 || !isSingleSupplier}
              className="w-full rounded-xl bg-[#086B3A] hover:bg-[#06522c] px-5 py-3.5 text-xs font-bold text-white shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isLoading
                  ? "Submitting Order…"
                  : `Place Order • Est. ₹${estimatedSubtotal.toLocaleString("en-IN")}`}
              </span>
            </button>
          </form>

          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-black text-[#1F2937]">Order Summary</h2>
              <span className="text-[11px] font-bold text-[#6B7280]">
                {items.length} item{items.length === 1 ? "" : "s"}
              </span>
            </div>

            {supplierName && isSingleSupplier && (
              <div className="p-3 rounded-2xl bg-[#D1F0DF]/40 border border-emerald-200 flex items-center gap-2 text-xs">
                <Store className="w-4 h-4 text-[#086B3A] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] text-[#6B7280] block">
                    Single-Yard Fulfillment
                  </span>
                  <span className="font-bold text-[#086B3A] truncate block">
                    {supplierName}
                  </span>
                </div>
              </div>
            )}

            {items.length > 0 && (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.supplierProductId}
                    className="flex items-start justify-between gap-3 text-xs pb-2 border-b border-slate-100 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1F2937] truncate">
                        {item.productName}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {item.quantity} × ₹{item.price.toLocaleString("en-IN")} / {item.unit}
                      </p>
                    </div>
                    <span className="font-black text-[#1F2937] shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#6B7280]">
                  <Truck className="w-4 h-4 text-[#086B3A]" />
                  <span>Estimated Vehicle Load</span>
                </span>
                <span className="font-bold text-[#1F2937]">
                  {totalTons} MT ({totalWeightKg.toLocaleString("en-IN")} kg)
                </span>
              </div>
            )}

            <div className="border-t border-slate-200 pt-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B7280]">
                  Estimated Subtotal
                </span>
                <span className="text-xl font-black text-[#1F2937]">
                  ₹{estimatedSubtotal.toLocaleString("en-IN")}
                </span>
              </div>
              <p className="text-[10px] text-[#6B7280]">
                Estimate only — final subtotal, freight, GST, and total are calculated and verified by the backend on submission.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#6B7280]">
              <ShieldCheck className="w-4 h-4 text-[#086B3A] shrink-0" />
              <span>Verified yard dispatch upon backend order confirmation.</span>
            </div>

            {items.length === 0 && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 space-y-2">
                <p className="font-semibold">Your cart has no purchasable items.</p>
                <Link
                  to="/products"
                  className="inline-block font-bold text-[#086B3A] hover:underline"
                >
                  Browse Construction Materials →
                </Link>
              </div>
            )}

            {!isSingleSupplier && (
              <p
                role="alert"
                className="rounded-2xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700"
              >
                Supplier mismatch: orders must only include items from a single supplier yard.
              </p>
            )}
          </aside>
        </div>
      </main>

      <CartDrawer />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};
