import { SESSION_POLICY } from "../services/authConfig";
import type { CustomerSession } from "../services/authApi";

export const MOCK_AUTH_STORAGE_KEY = "buildzzy365_dev_mock_auth_state";
export const MOCK_VERIFICATION_CODE = "123456";
export const MOCK_CSRF_TOKEN = "dev-mock-csrf-token";
export const MOCK_CSRF_PARAM = "_csrf";

export const SEEDED_CUSTOMER = {
  userId: "7c346b93-c074-42a2-8183-ee633c311452",
  email: "customer@example.test",
  roles: ["CUSTOMER"],
  password: "Password123!",
} as const;

export const SEEDED_UNAVAILABLE_CUSTOMER = {
  userId: "b2e4f8a1-91d3-4c77-a52e-6012c9f8b341",
  email: "unavailable@example.test",
  roles: ["CUSTOMER"],
  password: "Password123!",
} as const;

export type MockAccountStatus = "ACTIVE" | "UNAVAILABLE";

/**
 * Persisted non-sensitive mock user metadata.
 * Passwords are NEVER stored here or in any browser storage API.
 */
interface PersistedMockUser {
  userId: string;
  email: string;
  roles: string[];
  verified: boolean;
  accountStatus: MockAccountStatus;
  createdAt: number;
}

interface PersistedMockSession {
  sessionId: string;
  userId: string;
  createdAt: number;
  lastActivityAt: number;
}

interface PersistedMockState {
  version: 1;
  users: PersistedMockUser[];
  session: PersistedMockSession | null;
}

export interface MockStoreResult<T> {
  status: number;
  body?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface MockAuthStoreOptions {
  storage?: StorageLike | null;
  now?: () => number;
}

function generateUuid(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function createSeededUsers(nowMs: number): PersistedMockUser[] {
  return [
    {
      userId: SEEDED_CUSTOMER.userId,
      email: SEEDED_CUSTOMER.email,
      roles: [...SEEDED_CUSTOMER.roles],
      verified: true,
      accountStatus: "ACTIVE",
      createdAt: nowMs,
    },
    {
      userId: SEEDED_UNAVAILABLE_CUSTOMER.userId,
      email: SEEDED_UNAVAILABLE_CUSTOMER.email,
      roles: [...SEEDED_UNAVAILABLE_CUSTOMER.roles],
      verified: true,
      accountStatus: "UNAVAILABLE",
      createdAt: nowMs,
    },
  ];
}

function createSeededPasswords(): Map<string, string> {
  const map = new Map<string, string>();
  map.set(SEEDED_CUSTOMER.email, SEEDED_CUSTOMER.password);
  map.set(
    SEEDED_UNAVAILABLE_CUSTOMER.email,
    SEEDED_UNAVAILABLE_CUSTOMER.password,
  );
  return map;
}

function isValidPersistedUser(value: unknown): value is PersistedMockUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Partial<PersistedMockUser>;
  return (
    typeof user.userId === "string" &&
    typeof user.email === "string" &&
    Array.isArray(user.roles) &&
    user.roles.every((role) => typeof role === "string") &&
    typeof user.verified === "boolean" &&
    (user.accountStatus === "ACTIVE" || user.accountStatus === "UNAVAILABLE") &&
    typeof user.createdAt === "number"
  );
}

function isValidPersistedSession(
  value: unknown,
): value is PersistedMockSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Partial<PersistedMockSession>;
  return (
    typeof session.sessionId === "string" &&
    typeof session.userId === "string" &&
    typeof session.createdAt === "number" &&
    typeof session.lastActivityAt === "number"
  );
}

export class MockAuthStore {
  private readonly storage: StorageLike | null;
  private readonly now: () => number;
  /**
   * In-memory only password map for dev simulation.
   * Never serialized to localStorage or sessionStorage.
   */
  private readonly passwords: Map<string, string>;

  constructor(options: MockAuthStoreOptions = {}) {
    this.storage =
      options.storage === undefined ? getDefaultStorage() : options.storage;
    this.now = options.now ?? (() => Date.now());
    this.passwords = createSeededPasswords();
    // Ensure initial storage is valid with seeded synthetic accounts.
    this.saveState(this.loadState());
  }

  private memoryFallback: PersistedMockState | null = null;

  private loadState(): PersistedMockState {
    if (!this.storage) {
      if (!this.memoryFallback) {
        this.memoryFallback = {
          version: 1,
          users: createSeededUsers(this.now()),
          session: null,
        };
      }
      return this.memoryFallback;
    }

    try {
      const raw = this.storage.getItem(MOCK_AUTH_STORAGE_KEY);
      if (!raw) {
        return {
          version: 1,
          users: createSeededUsers(this.now()),
          session: null,
        };
      }

      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        throw new Error("Invalid persisted mock auth state.");
      }

      const candidate = parsed as Partial<PersistedMockState>;
      const users = Array.isArray(candidate.users)
        ? candidate.users.filter(isValidPersistedUser)
        : [];

      // Always ensure seeded synthetic accounts exist with their stable UUIDs.
      const existingEmails = new Set(users.map((u) => normalizeEmail(u.email)));
      for (const seeded of createSeededUsers(this.now())) {
        if (!existingEmails.has(normalizeEmail(seeded.email))) {
          users.push(seeded);
        }
      }

      const session = isValidPersistedSession(candidate.session)
        ? candidate.session
        : null;

      return { version: 1, users, session };
    } catch {
      return {
        version: 1,
        users: createSeededUsers(this.now()),
        session: null,
      };
    }
  }

  private saveState(state: PersistedMockState): void {
    // Strip any unexpected fields before persistence so passwords can never leak.
    const sanitized: PersistedMockState = {
      version: 1,
      users: state.users.map((user) => ({
        userId: user.userId,
        email: normalizeEmail(user.email),
        roles: [...user.roles],
        verified: user.verified,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt,
      })),
      session: state.session
        ? {
            sessionId: state.session.sessionId,
            userId: state.session.userId,
            createdAt: state.session.createdAt,
            lastActivityAt: state.session.lastActivityAt,
          }
        : null,
    };

    if (!this.storage) {
      this.memoryFallback = sanitized;
      return;
    }

    try {
      this.storage.setItem(MOCK_AUTH_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      this.memoryFallback = sanitized;
    }
  }

  private toCustomerSession(user: PersistedMockUser): CustomerSession {
    return {
      userId: user.userId,
      email: user.email,
      roles: [...user.roles],
    };
  }

  private createSession(
    state: PersistedMockState,
    user: PersistedMockUser,
  ): PersistedMockSession {
    const timestamp = this.now();
    const session: PersistedMockSession = {
      sessionId: generateUuid(),
      userId: user.userId,
      createdAt: timestamp,
      lastActivityAt: timestamp,
    };
    state.session = session;
    this.saveState(state);
    return session;
  }

  register(
    rawEmail: string,
    password: string,
  ): MockStoreResult<{ email: string; verificationRequired: boolean; message: string }> {
    const email = normalizeEmail(rawEmail);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return {
        status: 400,
        error: {
          code: "INVALID_EMAIL",
          message: "Enter a valid email address.",
        },
      };
    }

    if (typeof password !== "string" || password.length < 8) {
      return {
        status: 400,
        error: {
          code: "WEAK_PASSWORD",
          message: "Password must be at least 8 characters long.",
        },
      };
    }

    const state = this.loadState();
    const existing = state.users.find((u) => u.email === email);

    if (existing?.verified) {
      return {
        status: 409,
        error: {
          code: "EMAIL_EXISTS",
          message: "An account with this email is already registered. Please sign in.",
        },
      };
    }

    if (existing) {
      // Unverified re-registration keeps the same stable UUID and refreshes in-memory password.
      this.passwords.set(email, password);
      this.saveState(state);
    } else {
      state.users.push({
        userId: generateUuid(),
        email,
        roles: ["CUSTOMER"],
        verified: false,
        accountStatus: "ACTIVE",
        createdAt: this.now(),
      });
      this.passwords.set(email, password);
      this.saveState(state);
    }

    return {
      status: 201,
      body: {
        email,
        verificationRequired: true,
        message: "Verification code sent. Use development test code 123456.",
      },
    };
  }

  verifyEmail(
    rawEmail: string,
    rawCode: string,
  ): MockStoreResult<{ session: CustomerSession; message: string }> {
    const email = normalizeEmail(rawEmail);
    const code = rawCode.trim();

    const state = this.loadState();
    const user = state.users.find((u) => u.email === email);

    if (!user) {
      return {
        status: 404,
        error: {
          code: "USER_NOT_FOUND",
          message: "No pending registration found for this email address.",
        },
      };
    }

    if (code !== MOCK_VERIFICATION_CODE) {
      return {
        status: 400,
        error: {
          code: "INVALID_CODE",
          message: "Invalid verification code. Please check the code and try again.",
        },
      };
    }

    user.verified = true;
    this.createSession(state, user);

    return {
      status: 200,
      body: {
        session: this.toCustomerSession(user),
        message: "Email verified successfully. You are now signed in.",
      },
    };
  }

  resendVerificationCode(
    rawEmail: string,
  ): MockStoreResult<{ email: string; message: string }> {
    const email = normalizeEmail(rawEmail);
    const state = this.loadState();
    const user = state.users.find((u) => u.email === email);

    if (!user) {
      return {
        status: 404,
        error: {
          code: "USER_NOT_FOUND",
          message: "No registration found for this email address.",
        },
      };
    }

    if (user.verified) {
      return {
        status: 400,
        error: {
          code: "ALREADY_VERIFIED",
          message: "This email is already verified. You can sign in directly.",
        },
      };
    }

    return {
      status: 200,
      body: {
        email,
        message: "A new verification code has been issued (development code: 123456).",
      },
    };
  }

  login(rawEmail: string, password: string): MockStoreResult<CustomerSession> {
    const email = normalizeEmail(rawEmail);
    const state = this.loadState();
    const user = state.users.find((u) => u.email === email);

    if (!user) {
      return {
        status: 401,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password.",
        },
      };
    }

    if (!user.verified) {
      return {
        status: 403,
        error: {
          code: "EMAIL_NOT_VERIFIED",
          message: "Please verify your email address before signing in.",
        },
      };
    }

    const expectedPassword = this.passwords.get(email);
    if (!expectedPassword) {
      return {
        status: 401,
        error: {
          code: "PASSWORD_NOT_PERSISTED",
          message:
            "Mock passwords are not persisted across browser reloads. Register again or sign in with customer@example.test.",
        },
      };
    }

    if (expectedPassword !== password) {
      return {
        status: 401,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password.",
        },
      };
    }

    this.createSession(state, user);

    if (user.accountStatus === "UNAVAILABLE") {
      return {
        status: 200,
        body: this.toCustomerSession(user),
      };
    }

    return {
      status: 200,
      body: this.toCustomerSession(user),
    };
  }

  getMe(): MockStoreResult<CustomerSession> {
    const state = this.loadState();
    const session = state.session;

    if (!session) {
      return {
        status: 401,
        error: {
          code: "UNAUTHENTICATED",
          message: "No active session.",
        },
      };
    }

    const currentTime = this.now();

    if (currentTime - session.createdAt >= SESSION_POLICY.absoluteTimeoutMs) {
      state.session = null;
      this.saveState(state);
      return {
        status: 401,
        error: {
          code: "SESSION_EXPIRED",
          message: "Your session reached the 12-hour maximum lifetime.",
        },
      };
    }

    if (currentTime - session.lastActivityAt >= SESSION_POLICY.idleTimeoutMs) {
      state.session = null;
      this.saveState(state);
      return {
        status: 401,
        error: {
          code: "SESSION_EXPIRED",
          message: "Your session expired after 30 minutes of inactivity.",
        },
      };
    }

    const user = state.users.find((u) => u.userId === session.userId);
    if (!user) {
      state.session = null;
      this.saveState(state);
      return {
        status: 401,
        error: {
          code: "UNAUTHENTICATED",
          message: "Session user could not be found.",
        },
      };
    }

    // Slide idle timeout window on authenticated activity.
    session.lastActivityAt = currentTime;
    this.saveState(state);

    if (user.accountStatus === "UNAVAILABLE") {
      return {
        status: 403,
        error: {
          code: "ACCOUNT_UNAVAILABLE",
          message:
            "Your login succeeded, but no active customer profile is available.",
        },
      };
    }

    return {
      status: 200,
      body: this.toCustomerSession(user),
    };
  }

  logout(): MockStoreResult<void> {
    const state = this.loadState();
    state.session = null;
    this.saveState(state);
    return { status: 204 };
  }

  /** Test/dev helper to clear state back to seeded defaults. */
  reset(): void {
    this.passwords.clear();
    for (const [email, password] of createSeededPasswords().entries()) {
      this.passwords.set(email, password);
    }

    const fresh: PersistedMockState = {
      version: 1,
      users: createSeededUsers(this.now()),
      session: null,
    };

    if (this.storage) {
      this.storage.removeItem(MOCK_AUTH_STORAGE_KEY);
    }
    this.saveState(fresh);
  }
}

export const mockAuthStore = new MockAuthStore();
