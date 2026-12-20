import { describe, expect, it } from "vitest";
import { SESSION_POLICY } from "../../services/authConfig";
import {
  MOCK_AUTH_STORAGE_KEY,
  MOCK_VERIFICATION_CODE,
  MockAuthStore,
  SEEDED_CUSTOMER,
  SEEDED_UNAVAILABLE_CUSTOMER,
  type StorageLike,
} from "../mockAuthStore";

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("MockAuthStore", () => {
  it("1. returns 401 on initial getMe when unauthenticated", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });
    const result = store.getMe();
    expect(result.status).toBe(401);
    expect(result.body).toBeUndefined();
  });

  it("4 & 5. rejects invalid verification code and blocks unverified sign-in", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });

    const reg = store.register("builder@example.test", "StrongPass123!");
    expect(reg.status).toBe(201);
    expect(reg.body?.verificationRequired).toBe(true);

    const loginBeforeVerify = store.login(
      "builder@example.test",
      "StrongPass123!",
    );
    expect(loginBeforeVerify.status).toBe(403);
    expect(loginBeforeVerify.error?.code).toBe("EMAIL_NOT_VERIFIED");

    const badVerify = store.verifyEmail("builder@example.test", "000000");
    expect(badVerify.status).toBe(400);
    expect(badVerify.error?.code).toBe("INVALID_CODE");
    expect(store.getMe().status).toBe(401);
  });

  it("6 & 7. verifies email with 123456, establishes session, and returns exact /api/me shape", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });
    store.register("verified@example.test", "StrongPass123!");

    const verify = store.verifyEmail(
      "verified@example.test",
      MOCK_VERIFICATION_CODE,
    );
    expect(verify.status).toBe(200);
    expect(verify.body?.session.email).toBe("verified@example.test");
    expect(verify.body?.session.roles).toEqual(["CUSTOMER"]);

    const me = store.getMe();
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      userId: verify.body?.session.userId,
      email: "verified@example.test",
      roles: ["CUSTOMER"],
    });
    expect(Object.keys(me.body ?? {}).sort()).toEqual([
      "email",
      "roles",
      "userId",
    ]);
  });

  it("8. preserves the exact same UUID for the same customer across logins", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });
    const first = store.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    expect(first.status).toBe(200);
    expect(first.body?.userId).toBe(SEEDED_CUSTOMER.userId);

    store.logout();
    expect(store.getMe().status).toBe(401);

    const second = store.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    expect(second.status).toBe(200);
    expect(second.body?.userId).toBe(first.body?.userId);
  });

  it("9. preserves active session across simulated reloads without persisting passwords", () => {
    const storage = createMemoryStorage();
    const storeBeforeReload = new MockAuthStore({ storage });
    storeBeforeReload.register("reload@example.test", "SecretPassword99!");
    const verify = storeBeforeReload.verifyEmail(
      "reload@example.test",
      MOCK_VERIFICATION_CODE,
    );
    const persistedRaw = storage.getItem(MOCK_AUTH_STORAGE_KEY) ?? "";

    // Passwords must never be persisted to browser storage.
    expect(persistedRaw).not.toContain("SecretPassword99!");
    expect(persistedRaw).not.toContain("password");

    // Simulate reload with a brand new store instance reading the same storage.
    const storeAfterReload = new MockAuthStore({ storage });
    const me = storeAfterReload.getMe();
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      userId: verify.body?.session.userId,
      email: "reload@example.test",
      roles: ["CUSTOMER"],
    });
  });

  it("10. expires mock sessions after 30 minutes idle and 12 hours absolute", () => {
    let clock = 1_700_000_000_000;
    const storage = createMemoryStorage();
    const store = new MockAuthStore({ storage, now: () => clock });

    store.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    expect(store.getMe().status).toBe(200);

    // Advance 29 minutes: still valid (and slides idle window).
    clock += 29 * 60 * 1000;
    expect(store.getMe().status).toBe(200);

    // Advance 30 minutes without activity: idle expiry -> 401.
    clock += SESSION_POLICY.idleTimeoutMs;
    const idleExpired = store.getMe();
    expect(idleExpired.status).toBe(401);
    expect(idleExpired.error?.code).toBe("SESSION_EXPIRED");

    // Test absolute 12-hour lifetime even with active polling every 20 minutes.
    store.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    for (let i = 0; i < 35; i += 1) {
      clock += 20 * 60 * 1000;
      expect(store.getMe().status).toBe(200);
    }
    // Total elapsed = 35 * 20 = 700 minutes (11h40m). Advance 20 more minutes -> 12h00m.
    clock += 20 * 60 * 1000;
    const absoluteExpired = store.getMe();
    expect(absoluteExpired.status).toBe(401);
    expect(absoluteExpired.error?.code).toBe("SESSION_EXPIRED");
  });

  it("11. returns 403 for authenticated user without an active local customer profile", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });
    const login = store.login(
      SEEDED_UNAVAILABLE_CUSTOMER.email,
      SEEDED_UNAVAILABLE_CUSTOMER.password,
    );
    expect(login.status).toBe(200);

    const me = store.getMe();
    expect(me.status).toBe(403);
    expect(me.error?.code).toBe("ACCOUNT_UNAVAILABLE");
  });

  it("12. invalidates session on logout so /api/me returns 401", () => {
    const store = new MockAuthStore({ storage: createMemoryStorage() });
    store.login(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
    expect(store.getMe().status).toBe(200);

    expect(store.logout().status).toBe(204);
    expect(store.getMe().status).toBe(401);
  });
});
