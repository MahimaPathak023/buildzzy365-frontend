import { setupWorker } from "msw/browser";
import { authHandlers } from "./handlers";
import { catalogHandlers } from "./catalogHandlers";
import { orderHandlers } from "./orderHandlers";
import { supplierHandlers } from "./supplierHandlers";
import { mockSupplierStore } from "./mockSupplierStore";
import { SEEDED_CUSTOMER } from "./mockAuthStore";

export function createBrowserWorker(options: {
  includeAuth: boolean;
  includeCommerce: boolean;
  includeSupplier: boolean;
}) {
  if (options.includeSupplier && options.includeAuth) {
    mockSupplierStore.seed(SEEDED_CUSTOMER.userId, { businessName: "Deccan BuildMart", shopName: "Deccan BuildMart", contactName: "Demo Owner", phone: "9876543210", gstNumber: "", address: "Demo yard", city: "Bangalore", pincode: "560034", serviceArea: "Bangalore" }, "ACTIVE");
  }
  const handlers = [
    ...(options.includeAuth ? authHandlers : []),
    ...(options.includeCommerce ? [...catalogHandlers, ...orderHandlers] : []),
    ...(options.includeSupplier ? supplierHandlers : []),
  ];
  return setupWorker(...handlers);
}

export const worker = setupWorker(...authHandlers);
