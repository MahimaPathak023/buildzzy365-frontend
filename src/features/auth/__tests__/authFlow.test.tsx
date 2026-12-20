import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter } from "react-router";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { createAppStore } from "../../../app/store";
import { NotificationProvider } from "../../../components/common/NotificationProvider";
import { server } from "../../../mocks/server";
import {
  SEEDED_CUSTOMER,
  SEEDED_UNAVAILABLE_CUSTOMER,
  mockAuthStore,
} from "../../../mocks/mockAuthStore";

const catalogPassthroughHandlers = [
  http.get("/catalog-api/api/category", () => HttpResponse.json([])),
  http.get("/catalog-api/api/products", () =>
    HttpResponse.json({
      content: [],
      totalElements: 0,
      totalPages: 0,
      size: 20,
      number: 0,
      first: true,
      last: true,
      empty: true,
    }),
  ),
];

function renderApp(initialEntries: string[] = ["/"]) {
  const store = createAppStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <NotificationProvider>
          <MemoryRouter initialEntries={initialEntries}>
            <App />
          </MemoryRouter>
        </NotificationProvider>
      </Provider>,
    ),
  };
}

describe("Customer Authentication Flows", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_MOCK_AUTH", "true");
    server.use(...catalogPassthroughHandlers);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("1. initial /api/me returns 401 before login", async () => {
    const response = await fetch("/api/me", { credentials: "include" });
    expect(response.status).toBe(401);
  });

  it("2. unauthenticated user cannot access /dashboard and is redirected to /login", async () => {
    renderApp(["/dashboard"]);

    expect(
      await screen.findByRole("heading", {
        name: /sign in to your customer account/i,
      }),
    ).toBeInTheDocument();
  });

  it("3, 4, 5, 6. registration redirects to verification, rejects bad code, blocks unverified login, and signs in after 123456", async () => {
    const user = userEvent.setup();
    renderApp(["/register"]);

    await user.type(screen.getByLabelText(/email address/i), "newsite@example.test");
    await user.type(screen.getByLabelText(/^password$/i), "BuildSafe123!");
    await user.type(screen.getByLabelText(/confirm password/i), "BuildSafe123!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    // Redirected to verify-email
    expect(
      await screen.findByRole("heading", {
        name: /verify your email address/i,
      }),
    ).toBeInTheDocument();

    // Invalid verification code is rejected
    const codeInput = screen.getByLabelText(/verification code/i);
    await user.type(codeInput, "999999");
    await user.click(screen.getByRole("button", { name: /verify & sign in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /invalid verification code/i,
    );

    // Unverified account cannot sign in
    const unverifiedLogin = await fetch("/__mock-auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "newsite@example.test",
        password: "BuildSafe123!",
      }),
    });
    expect(unverifiedLogin.status).toBe(403);

    // Valid code 123456 activates account and navigates to dashboard
    await user.clear(codeInput);
    await user.type(codeInput, "123456");
    await user.click(screen.getByRole("button", { name: /verify & sign in/i }));

    expect(
      await screen.findByRole("heading", { name: /customer dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("newsite@example.test").length).toBeGreaterThan(0);
  });

  it("7 & 8. successful login returns exact /api/me fixture and keeps same UUID across logins", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await user.type(screen.getByLabelText(/email address/i), SEEDED_CUSTOMER.email);
    await user.type(screen.getByLabelText(/password/i), SEEDED_CUSTOMER.password);
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByRole("heading", { name: /customer dashboard/i }),
    ).toBeInTheDocument();
    const firstUserId = screen.getByTestId("dashboard-user-id").textContent;
    expect(firstUserId).toBe(SEEDED_CUSTOMER.userId);

    const meResponse = await fetch("/api/me", { credentials: "include" });
    expect(meResponse.status).toBe(200);
    expect(await meResponse.json()).toEqual({
      userId: SEEDED_CUSTOMER.userId,
      email: SEEDED_CUSTOMER.email,
      roles: ["CUSTOMER"],
    });

    // Sign out and sign back in -> UUID stays identical.
    await user.click(screen.getByRole("button", { name: /sign out/i }));
    expect(
      await screen.findByRole("heading", { name: /you are signed out/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /sign in again/i }));
    await user.type(screen.getByLabelText(/email address/i), SEEDED_CUSTOMER.email);
    await user.type(screen.getByLabelText(/password/i), SEEDED_CUSTOMER.password);
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByTestId("dashboard-user-id"),
    ).toHaveTextContent(SEEDED_CUSTOMER.userId);
  });

  it("9. reload restores the authenticated session without requiring re-login", async () => {
    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);

    // Fresh Redux store + fresh router simulates full browser reload.
    renderApp(["/dashboard"]);

    expect(
      await screen.findByRole("heading", { name: /customer dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-user-id")).toHaveTextContent(
      SEEDED_CUSTOMER.userId,
    );
  });

  it("11. 403 from /api/me displays account-unavailable screen", async () => {
    const user = userEvent.setup();
    renderApp(["/login"]);

    await user.type(
      screen.getByLabelText(/email address/i),
      SEEDED_UNAVAILABLE_CUSTOMER.email,
    );
    await user.type(
      screen.getByLabelText(/password/i),
      SEEDED_UNAVAILABLE_CUSTOMER.password,
    );
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByRole("heading", { name: /account unavailable/i }),
    ).toBeInTheDocument();
  });

  it("12. mock logout invalidates session and /api/me returns 401", async () => {
    const user = userEvent.setup();
    mockAuthStore.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);

    renderApp(["/dashboard"]);
    expect(
      await screen.findByRole("heading", { name: /customer dashboard/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /sign out/i }));

    expect(
      await screen.findByRole("heading", { name: /you are signed out/i }),
    ).toBeInTheDocument();

    await waitFor(async () => {
      const meResponse = await fetch("/api/me", { credentials: "include" });
      expect(meResponse.status).toBe(401);
    });
  });

  it("13. redirecting from /checkout to /login preserves destination and returns to /checkout after login", async () => {
    const user = userEvent.setup();
    renderApp(["/checkout"]);

    expect(
      await screen.findByRole("heading", {
        name: /sign in to your customer account/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/sign in to continue to site delivery checkout/i),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), SEEDED_CUSTOMER.email);
    await user.type(screen.getByLabelText(/password/i), SEEDED_CUSTOMER.password);
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    expect(
      await screen.findByRole("heading", {
        name: /site delivery & order checkout/i,
      }),
    ).toBeInTheDocument();
  });

  it("14. public catalog pages remain accessible while anonymous", async () => {
    renderApp(["/products"]);

    expect(
      (await screen.findAllByRole("link", { name: /sign in/i })).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByRole("heading", {
        name: /sign in to your customer account/i,
      }),
    ).not.toBeInTheDocument();
  });

  it("does not treat 500 server errors from /api/me as logout", async () => {
    server.use(
      http.get("/api/me", () =>
        HttpResponse.json({ message: "Internal error" }, { status: 500 }),
      ),
    );

    renderApp(["/dashboard"]);

    expect(
      await screen.findByRole("heading", {
        name: /unable to verify your session/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        name: /sign in to your customer account/i,
      }),
    ).not.toBeInTheDocument();
  });
});
