import type { CustomerSession } from "./authApi";
import { MOCK_AUTH_ENDPOINTS, isMockAuthEnabled } from "./authConfig";

export interface MockAuthApiError {
  code?: string;
  message: string;
  status: number;
}

export interface MockRegisterResult {
  email: string;
  verificationRequired: boolean;
  message: string;
}

export interface MockVerifyResult {
  session: CustomerSession;
  message: string;
}

function assertMockEnabled(): void {
  if (!isMockAuthEnabled()) {
    throw new Error("Mock authentication is disabled outside development mode.");
  }
}

async function postMockJson<T>(
  url: string,
  body?: Record<string, unknown>,
): Promise<T> {
  assertMockEnabled();

  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const payload = (data ?? {}) as { code?: string; message?: string };
    const error: MockAuthApiError = {
      status: response.status,
      code: typeof payload.code === "string" ? payload.code : undefined,
      message:
        typeof payload.message === "string" && payload.message.trim()
          ? payload.message
          : `Request failed (HTTP ${response.status}).`,
    };
    throw error;
  }

  return data as T;
}

export function isMockAuthApiError(error: unknown): error is MockAuthApiError {
  return (
    Boolean(error) &&
    typeof error === "object" &&
    typeof (error as Partial<MockAuthApiError>).status === "number" &&
    typeof (error as Partial<MockAuthApiError>).message === "string"
  );
}

export function mockRegister(email: string, password: string) {
  return postMockJson<MockRegisterResult>(MOCK_AUTH_ENDPOINTS.register, {
    email,
    password,
  });
}

export function mockVerifyEmail(email: string, code: string) {
  return postMockJson<MockVerifyResult>(MOCK_AUTH_ENDPOINTS.verifyEmail, {
    email,
    code,
  });
}

export function mockResendVerificationCode(email: string) {
  return postMockJson<{ email: string; message: string }>(
    MOCK_AUTH_ENDPOINTS.resendCode,
    { email },
  );
}

export function mockLogin(email: string, password: string) {
  return postMockJson<CustomerSession>(MOCK_AUTH_ENDPOINTS.login, {
    email,
    password,
  });
}

export function mockLogout() {
  return postMockJson<void>(MOCK_AUTH_ENDPOINTS.logout);
}
