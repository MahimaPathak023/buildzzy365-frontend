import { AUTH_ENDPOINTS } from "./authConfig";

export interface CsrfTokenResponse {
  parameterName: string;
  token: string;
  headerName?: string;
}

export interface RealLoginOptions {
  navigate?: (url: string) => void;
}

export interface RealLogoutOptions {
  fetchImpl?: typeof fetch;
  documentImpl?: Document;
}

/**
 * Starts the Spring Security + AWS Cognito OAuth login flow via a normal
 * top-level browser navigation to GET /auth/login.
 */
export function startRealLogin(options: RealLoginOptions = {}): void {
  const navigate =
    options.navigate ?? ((url: string) => window.location.assign(url));
  navigate(AUTH_ENDPOINTS.login);
}

/**
 * Fetches the active CSRF token required for Spring Security POST /auth/logout.
 */
export async function fetchCsrfToken(
  fetchImpl: typeof fetch = fetch,
): Promise<CsrfTokenResponse> {
  const response = await fetchImpl(AUTH_ENDPOINTS.csrf, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch CSRF token (HTTP ${response.status}).`,
    );
  }

  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== "object" ||
    typeof (data as Partial<CsrfTokenResponse>).parameterName !== "string" ||
    !(data as Partial<CsrfTokenResponse>).parameterName?.trim() ||
    typeof (data as Partial<CsrfTokenResponse>).token !== "string" ||
    !(data as Partial<CsrfTokenResponse>).token?.trim()
  ) {
    throw new Error("Invalid CSRF token response from auth service.");
  }

  return data as CsrfTokenResponse;
}

/**
 * Submits a top-level HTML form to POST /auth/logout containing the CSRF
 * parameter returned by GET /auth/csrf so the backend can perform the
 * Cognito logout and redirect.
 */
export function submitLogoutForm(
  csrf: CsrfTokenResponse,
  documentImpl: Document = document,
): HTMLFormElement {
  const form = documentImpl.createElement("form");
  form.method = "POST";
  form.action = AUTH_ENDPOINTS.logout;
  form.style.display = "none";
  form.setAttribute("data-auth-logout-form", "true");

  const csrfInput = documentImpl.createElement("input");
  csrfInput.type = "hidden";
  csrfInput.name = csrf.parameterName;
  csrfInput.value = csrf.token;
  form.appendChild(csrfInput);

  documentImpl.body.appendChild(form);
  form.submit();
  return form;
}

/**
 * Executes the real Spring Security logout flow:
 * 1. GET /auth/csrf
 * 2. Read parameterName and token
 * 3. Submit top-level HTML form to POST /auth/logout
 */
export async function performRealLogout(
  options: RealLogoutOptions = {},
): Promise<HTMLFormElement> {
  const csrf = await fetchCsrfToken(options.fetchImpl);
  return submitLogoutForm(csrf, options.documentImpl);
}
