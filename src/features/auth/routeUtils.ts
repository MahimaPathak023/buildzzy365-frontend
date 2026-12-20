export interface RedirectLocationLike {
  pathname?: string;
  search?: string;
  hash?: string;
}

export interface AuthLocationState {
  from?: RedirectLocationLike | string;
  email?: string;
}

const DISALLOWED_RETURN_PREFIXES = [
  "/login",
  "/register",
  "/verify-email",
  "/signed-out",
  "/account-unavailable",
];

/**
 * Ensures post-login redirects stay strictly within safe same-origin relative
 * application routes and never loop back to auth pages.
 */
export function getSafeReturnPath(
  state: unknown,
  fallback = "/dashboard",
): string {
  if (!state || typeof state !== "object") return fallback;
  const rawFrom = (state as AuthLocationState).from;

  let candidate = "";
  if (typeof rawFrom === "string") {
    candidate = rawFrom.trim();
  } else if (rawFrom && typeof rawFrom === "object") {
    const pathname = typeof rawFrom.pathname === "string" ? rawFrom.pathname : "";
    const search = typeof rawFrom.search === "string" ? rawFrom.search : "";
    const hash = typeof rawFrom.hash === "string" ? rawFrom.hash : "";
    candidate = `${pathname}${search}${hash}`.trim();
  }

  if (!candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  const pathOnly = candidate.split(/[?#]/)[0] ?? "";
  if (
    DISALLOWED_RETURN_PREFIXES.some(
      (prefix) => pathOnly === prefix || pathOnly.startsWith(`${prefix}/`),
    )
  ) {
    return fallback;
  }

  return candidate;
}

export function getStateEmail(state: unknown): string {
  if (!state || typeof state !== "object") return "";
  const email = (state as AuthLocationState).email;
  return typeof email === "string" ? email.trim() : "";
}
