import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem, Product } from "../../types";
import type { RootState } from "../../app/store";

export interface SupplierConflict {
  product: Product;
  quantity: number;
  existingSupplierName: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  supplierConflict: SupplierConflict | null;
}

const initialState: CartState = {
  items: [],
  isOpen: false,
  supplierConflict: null,
};

export const getProductSupplierId = (product: Product): string =>
  product.orderItem ? String(product.orderItem.supplierId) : product.supplier.id;

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{
        product: Product;
        quantity?: number;
        replaceOnConflict?: boolean;
      }>,
    ) => {
      const { product, quantity = 1, replaceOnConflict = false } = action.payload;
      if (quantity <= 0) return;

      const incomingSupplierId = getProductSupplierId(product);
      if (state.items.length > 0) {
        const existingSupplierId = getProductSupplierId(state.items[0].product);
        if (existingSupplierId !== incomingSupplierId) {
          if (replaceOnConflict) {
            state.items = [
              {
                product,
                quantity,
                selected: true,
              },
            ];
            state.supplierConflict = null;
            return;
          }

          state.supplierConflict = {
            product,
            quantity,
            existingSupplierName: state.items[0].product.supplier.name,
          };
          return;
        }
      }

      state.supplierConflict = null;
      const existing = state.items.find((item) => item.product.id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          product,
          quantity,
          selected: true,
        });
      }
    },
    resolveSupplierConflict: (
      state,
      action: PayloadAction<"replace" | "cancel">,
    ) => {
      if (action.payload === "replace" && state.supplierConflict) {
        state.items = [
          {
            product: state.supplierConflict.product,
            quantity: state.supplierConflict.quantity,
            selected: true,
          },
        ];
      }
      state.supplierConflict = null;
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.product.id !== action.payload);
      if (state.items.length === 0) {
        state.supplierConflict = null;
      }
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) => {
      const item = state.items.find(
        (entry) => entry.product.id === action.payload.productId,
      );
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter(
            (i) => i.product.id !== action.payload.productId,
          );
          if (state.items.length === 0) {
            state.supplierConflict = null;
          }
        } else {
          item.quantity = action.payload.quantity;
        }
      }
    },
    toggleSelectItem: (state, action: PayloadAction<string>) => {
      const item = state.items.find((entry) => entry.product.id === action.payload);
      if (item) {
        item.selected = !item.selected;
      }
    },
    toggleSelectAll: (state, action: PayloadAction<boolean>) => {
      state.items.forEach((item) => {
        item.selected = action.payload;
      });
    },
    clearCart: (state) => {
      state.items = [];
      state.supplierConflict = null;
    },
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
  },
});

export const {
  addToCart,
  resolveSupplierConflict,
  removeFromCart,
  updateQuantity,
  toggleSelectItem,
  toggleSelectAll,
  clearCart,
  setCartOpen,
} = cartSlice.actions;

// Selectors
export const selectCartItems = (state: RootState) => state.cart.items;
export const selectIsCartOpen = (state: RootState) => state.cart.isOpen;
export const selectCartSupplierConflict = (state: RootState) =>
  state.cart.supplierConflict;
export const selectCartSupplier = (
  state: RootState,
): { id: string; name: string } | null => {
  const first = state.cart.items[0];
  if (!first) return null;
  return {
    id: getProductSupplierId(first.product),
    name: first.product.supplier.name,
  };
};
export const selectHasMixedSuppliers = (state: RootState): boolean =>
  new Set(
    state.cart.items.map((item) => getProductSupplierId(item.product)),
  ).size > 1;
export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((acc, item) => acc + item.quantity, 0);

export const selectCartSubtotal = (state: RootState) =>
  state.cart.items
    .filter((item) => item.selected)
    .reduce((acc, item) => acc + item.product.price * item.quantity, 0);

export const selectCartTotalWeightKg = (state: RootState) =>
  state.cart.items
    .filter((item) => item.selected)
    .reduce((acc, item) => {
      const unitWeightKg =
        typeof item.product.unitWeightKg === "number" &&
        Number.isFinite(item.product.unitWeightKg) &&
        item.product.unitWeightKg >= 0
          ? item.product.unitWeightKg
          : 1;
      return acc + unitWeightKg * item.quantity;
    }, 0);

export default cartSlice.reducer;
