import { http, HttpResponse } from "msw";
import { AUTH_ENDPOINTS, MOCK_AUTH_ENDPOINTS } from "../services/authConfig";
import {
  MOCK_CSRF_PARAM,
  MOCK_CSRF_TOKEN,
  mockAuthStore,
  type MockAuthStore,
} from "./mockAuthStore";

interface EmailPasswordBody {
  email?: string;
  password?: string;
}

interface VerifyEmailBody {
  email?: string;
  code?: string;
}

interface ResendBody {
  email?: string;
}

/**
 * Builds MSW handlers scoped strictly to authentication endpoints.
 * All catalog (/catalog-api/*) and order (/order-api/*) requests pass through
 * to the real Spring Boot services untouched.
 */
export function createAuthHandlers(store: MockAuthStore = mockAuthStore) {
  return [
    http.get(AUTH_ENDPOINTS.me, () => {
      const result = store.getMe();
      if (result.status === 200 && result.body) {
        return HttpResponse.json(result.body, { status: 200 });
      }
      return HttpResponse.json(result.error ?? { code: "ERROR", message: "Auth error." }, {
        status: result.status,
      });
    }),

    http.get(AUTH_ENDPOINTS.csrf, () => {
      return HttpResponse.json(
        {
          parameterName: MOCK_CSRF_PARAM,
          token: MOCK_CSRF_TOKEN,
          headerName: "X-CSRF-TOKEN",
        },
        { status: 200 },
      );
    }),

    http.post(AUTH_ENDPOINTS.logout, () => {
      store.logout();
      return new HttpResponse(null, { status: 204 });
    }),

    http.post(MOCK_AUTH_ENDPOINTS.register, async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as EmailPasswordBody;
      const result = store.register(body.email ?? "", body.password ?? "");
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post(MOCK_AUTH_ENDPOINTS.verifyEmail, async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as VerifyEmailBody;
      const result = store.verifyEmail(body.email ?? "", body.code ?? "");
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post(MOCK_AUTH_ENDPOINTS.resendCode, async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as ResendBody;
      const result = store.resendVerificationCode(body.email ?? "");
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post(MOCK_AUTH_ENDPOINTS.login, async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as EmailPasswordBody;
      const result = store.login(body.email ?? "", body.password ?? "");
      if (result.error) {
        return HttpResponse.json(result.error, { status: result.status });
      }
      return HttpResponse.json(result.body, { status: result.status });
    }),

    http.post(MOCK_AUTH_ENDPOINTS.logout, () => {
      store.logout();
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}

export const authHandlers = createAuthHandlers();
