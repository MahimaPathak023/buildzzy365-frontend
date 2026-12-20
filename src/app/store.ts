import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "../features/cart/cartSlice";
import locationReducer from "../features/location/locationSlice";
import orderDraftReducer from "../features/checkout/orderSlice";
import { authApi } from "../services/authApi";
import { catalogApi } from "../services/catalogApi";
import { orderApi } from "../services/orderApi";

export const createAppStore = () =>
  configureStore({
    reducer: {
      cart: cartReducer,
      location: locationReducer,
      orderDraft: orderDraftReducer,
      [authApi.reducerPath]: authApi.reducer,
      [catalogApi.reducerPath]: catalogApi.reducer,
      [orderApi.reducerPath]: orderApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        authApi.middleware,
        catalogApi.middleware,
        orderApi.middleware,
      ),
  });

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
