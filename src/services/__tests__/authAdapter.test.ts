import { describe, expect, it, vi } from "vitest";
import { isMockAuthEnabled } from "../authConfig";
import { performRealLogout, startRealLogin } from "../authAdapter";

describe("authConfig and real authAdapter", () => {
  it("15. never enables mock auth in production builds even when VITE_MOCK_AUTH is true", () => {
    expect(isMockAuthEnabled({ DEV: false, VITE_MOCK_AUTH: "true" })).toBe(
      false,
    );
    expect(isMockAuthEnabled({ DEV: false, VITE_MOCK_AUTH: "false" })).toBe(
      false,
    );
    expect(isMockAuthEnabled({ DEV: true, VITE_MOCK_AUTH: "false" })).toBe(
      false,
    );
    expect(isMockAuthEnabled({ DEV: true, VITE_MOCK_AUTH: undefined })).toBe(
      false,
    );
    expect(isMockAuthEnabled({ DEV: true, VITE_MOCK_AUTH: "true" })).toBe(true);
  });

  it("starts real login with browser navigation to /auth/login", () => {
    const navigate = vi.fn();
    startRealLogin({ navigate });
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/auth/login");
  });

  it("16. performs real-mode logout by fetching /auth/csrf and submitting top-level POST /auth/logout form", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          parameterName: "_csrf",
          token: "spring-csrf-token-xyz",
          headerName: "X-CSRF-TOKEN",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const submitSpy = vi
      .spyOn(HTMLFormElement.prototype, "submit")
      .mockImplementation(() => undefined);

    const form = await performRealLogout({
      fetchImpl: fetchMock,
      documentImpl: document,
    });

    expect(fetchMock).toHaveBeenCalledWith("/auth/csrf", {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    expect(form.method.toUpperCase()).toBe("POST");
    expect(form.action).toContain("/auth/logout");

    const hiddenInput = form.querySelector('input[type="hidden"]');
    expect(hiddenInput).not.toBeNull();
    expect(hiddenInput?.getAttribute("name")).toBe("_csrf");
    expect(hiddenInput?.getAttribute("value")).toBe("spring-csrf-token-xyz");
    expect(document.body.contains(form)).toBe(true);
    expect(submitSpy).toHaveBeenCalledTimes(1);

    form.remove();
  });
});
