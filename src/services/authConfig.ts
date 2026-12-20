export interface AuthEnv {
  DEV?: boolean;
  VITE_MOCK_AUTH?: string;
  VITE_MOCK_COMMERCE?: string;
  VITE_MOCK_SUPPLIER?: string;
}

export function isMockSupplierEnabled(env?: AuthEnv): boolean {
  const target = env ?? { DEV: import.meta.env.DEV, VITE_MOCK_SUPPLIER: import.meta.env.VITE_MOCK_SUPPLIER };
  return target.DEV === true && target.VITE_MOCK_SUPPLIER === "true";
}

/**
 * Development-only mock authentication guard.
 * Enabled strictly when running in Vite dev mode AND VITE_MOCK_AUTH === "true".
 * Production builds always evaluate import.meta.env.DEV as false.
 */
export function isMockAuthEnabled(env?: AuthEnv): boolean {
  const targetEnv = env ?? {
    DEV: import.meta.env.DEV,
    VITE_MOCK_AUTH: import.meta.env.VITE_MOCK_AUTH,
  };

  return targetEnv.DEV === true && targetEnv.VITE_MOCK_AUTH === "true";
}

/**
 * Development-only mock catalog/checkout/order guard.
 * Enabled strictly when running in Vite dev mode AND VITE_MOCK_COMMERCE === "true".
 * Kept separate from VITE_MOCK_AUTH so developers can run mock auth against
 * live catalog/order Spring Boot services when desired.
 */
export function isMockCommerceEnabled(env?: AuthEnv): boolean {
  const targetEnv = env ?? {
    DEV: import.meta.env.DEV,
    VITE_MOCK_COMMERCE: import.meta.env.VITE_MOCK_COMMERCE,
  };

  return targetEnv.DEV === true && targetEnv.VITE_MOCK_COMMERCE === "true";
}

export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  logout: "/auth/logout",
  csrf: "/auth/csrf",
  me: "/api/me",
} as const;

export const MOCK_AUTH_ENDPOINTS = {
  register: "/__mock-auth/register",
  verifyEmail: "/__mock-auth/verify-email",
  resendCode: "/__mock-auth/resend-code",
  login: "/__mock-auth/login",
  logout: "/__mock-auth/logout",
} as const;

export const SESSION_POLICY = {
  idleTimeoutMinutes: 30,
  absoluteTimeoutHours: 12,
  idleTimeoutMs: 30 * 60 * 1000,
  absoluteTimeoutMs: 12 * 60 * 60 * 1000,
} as const;
