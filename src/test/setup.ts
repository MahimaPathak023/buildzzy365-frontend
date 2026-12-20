import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "../mocks/server";
import { mockAuthStore } from "../mocks/mockAuthStore";
import { mockCommerceStore } from "../mocks/mockCommerceStore";

const TEST_ORIGIN = "http://localhost:3000";

function resolveTestUrl(input: RequestInfo | URL): RequestInfo | URL {
  if (typeof input === "string" && input.startsWith("/")) {
    return `${TEST_ORIGIN}${input}`;
  }
  return input;
}

const NativeRequest = globalThis.Request;
const NativeFetch = globalThis.fetch;

// Node's undici Request/fetch reject relative URLs like "/api/me", whereas
// browsers resolve them against window.location.origin.
class RelativeUrlRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(resolveTestUrl(input), init);
  }
}

globalThis.Request = RelativeUrlRequest as typeof Request;
globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) =>
  NativeFetch(resolveTestUrl(input), init);

beforeAll(() => {
  if (typeof window !== "undefined") {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: new URL(TEST_ORIGIN),
    });
  }
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
  mockAuthStore.reset();
  mockCommerceStore.reset();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterAll(() => {
  server.close();
});
