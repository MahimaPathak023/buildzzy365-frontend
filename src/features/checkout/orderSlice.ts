import {
  createSelector,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import type { CheckoutRequest, PaymentMethod } from "../../types/api";

export interface OrderDraftItem {
  supplierProductId: number;
  supplierId: number;
  supplierName: string;
  productId: number;
  productName: string;
  unit: string;
  price: number;
  quantity: number;
}

interface DeliveryDetails {
  deliveryAddressId?: string;
  deliveryCity: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
}

type OrderDraftState = DeliveryDetails;

const initialState: OrderDraftState = {
  deliveryAddressId: undefined,
  deliveryCity: "",
  deliveryAddress: "",
  paymentMethod: "COD",
};

export const orderSlice = createSlice({
  name: "orderDraft",
  initialState,
  reducers: {
    setDeliveryDetails: (
      state,
      action: PayloadAction<Partial<DeliveryDetails>>,
    ) => {
      Object.assign(state, action.payload);
    },
    clearOrderDraft: () => initialState,
  },
});

export const { setDeliveryDetails, clearOrderDraft } = orderSlice.actions;

export const selectOrderDraft = (state: RootState) => state.orderDraft;
const selectCartItemsState = (state: RootState) => state.cart.items;

/**
 * Cart is the only owner of line-item state. Memoized selector derives
 * backend supplier-product IDs from selected API-backed cart items so
 * checkout payloads never drift from cart edits.
 */
export const selectOrderItems = createSelector(
  [selectCartItemsState],
  (cartItems): OrderDraftItem[] =>
    cartItems.flatMap(({ product, quantity, selected }) => {
      if (!selected || !product.orderItem) return [];
      return [
        {
          supplierProductId: product.orderItem.supplierProductId,
          supplierId: product.orderItem.supplierId,
          supplierName: product.supplier.name,
          productId: product.orderItem.productId ?? 0,
          productName: product.name,
          unit: product.unit,
          price: product.price,
          quantity,
        },
      ];
    }),
);

export const selectOrderSupplierId = createSelector(
  [selectOrderItems],
  (items) => items[0]?.supplierId,
);

export const selectOrderSupplierName = createSelector(
  [selectOrderItems],
  (items) => items[0]?.supplierName,
);

export const selectOrderSupplierIds = createSelector(
  [selectOrderItems],
  (items) => Array.from(new Set(items.map((item) => item.supplierId))),
);

export const selectIsSingleSupplierOrder = createSelector(
  [selectOrderSupplierIds],
  (supplierIds) => supplierIds.length <= 1,
);

/** Locally estimated subtotal for UX preview only — backend totals are authoritative. */
export const selectOrderTotal = createSelector([selectOrderItems], (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0),
);

/**
 * Builds the DRAFT Phase 2 checkout request payload WITHOUT customerId.
 * Customer identity must be derived server-side from the authenticated session.
 */
export const selectCreateOrderPayload = createSelector(
  [selectOrderDraft, selectOrderItems],
  (draft, items): CheckoutRequest => {
    const expectedPrices: Record<string, number> = {};
    for (const item of items) {
      expectedPrices[String(item.supplierProductId)] = item.price;
    }

    return {
      items: items.map(({ supplierProductId, quantity }) => ({
        supplierProductId,
        quantity,
      })),
      ...(draft.deliveryAddressId
        ? { deliveryAddressId: draft.deliveryAddressId }
        : {}),
      deliveryCity: draft.deliveryCity,
      deliveryAddress: draft.deliveryAddress,
      paymentMethod: draft.paymentMethod,
      expectedPrices,
    };
  },
);

export default orderSlice.reducer;
