import { setupWorker } from "msw/browser";
import { authHandlers } from "./handlers";
import { catalogHandlers } from "./catalogHandlers";
import { orderHandlers } from "./orderHandlers";

export function createBrowserWorker(options: {
  includeAuth: boolean;
  includeCommerce: boolean;
}) {
  const handlers = [
    ...(options.includeAuth ? authHandlers : []),
    ...(options.includeCommerce ? [...catalogHandlers, ...orderHandlers] : []),
  ];
  return setupWorker(...handlers);
}

export const worker = setupWorker(...authHandlers);
