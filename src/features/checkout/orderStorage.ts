import type { OrderDetailsResponse } from "../../types/api";

const RECENT_ORDERS_STORAGE_KEY = "buildzzy365_recent_orders";
const MAX_RECENT_ORDERS = 20;

interface ScopedOrderEntry {
  ownerId?: string;
  order: OrderDetailsResponse;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object";

const readRawEntries = (): ScopedOrderEntry[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): ScopedOrderEntry[] => {
      if (!isRecord(entry)) return [];
      // Support both scoped entries and legacy plain OrderDetailsResponse entries.
      if (isRecord(entry.order) && typeof entry.order.orderId === "string") {
        return [
          {
            ownerId: typeof entry.ownerId === "string" ? entry.ownerId : undefined,
            order: entry.order as unknown as OrderDetailsResponse,
          },
        ];
      }
      if (typeof entry.orderId === "string") {
        return [{ order: entry as unknown as OrderDetailsResponse }];
      }
      return [];
    });
  } catch {
    return [];
  }
};

export const getRecentOrders = (ownerId?: string): OrderDetailsResponse[] => {
  const entries = readRawEntries();
  if (!ownerId) {
    return entries.map((entry) => entry.order);
  }
  return entries
    .filter((entry) => entry.ownerId === ownerId)
    .map((entry) => entry.order);
};

export const getRecentOrderById = (
  orderId: string,
  ownerId?: string,
): OrderDetailsResponse | undefined => {
  const normalized = orderId.trim();
  if (!normalized) return undefined;
  return getRecentOrders(ownerId).find((order) => order.orderId === normalized);
};

export const getLatestRecentOrder = (
  ownerId?: string,
): OrderDetailsResponse | undefined => getRecentOrders(ownerId)[0];

export const saveRecentOrder = (
  order: OrderDetailsResponse,
  ownerId?: string,
): OrderDetailsResponse => {
  if (typeof window === "undefined") return order;
  const existing = readRawEntries().filter(
    (entry) => entry.order.orderId !== order.orderId,
  );
  const next: ScopedOrderEntry[] = [{ ownerId, order }, ...existing].slice(
    0,
    MAX_RECENT_ORDERS,
  );
  window.localStorage.setItem(RECENT_ORDERS_STORAGE_KEY, JSON.stringify(next));
  return order;
};

export const clearRecentOrders = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(RECENT_ORDERS_STORAGE_KEY);
};
