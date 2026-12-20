import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useAppSelector } from "../../hooks";
import {
  authApi,
  isValidCustomerSession,
  useGetMeQuery,
  type CustomerSession,
} from "../../services/authApi";
import { isMockAuthEnabled } from "../../services/authConfig";
import { performRealLogout } from "../../services/authAdapter";
import { mockLogout } from "../../services/mockAuthClient";

export type CustomerSessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "unavailable"
  | "error";

const selectGetMe = authApi.endpoints.getMe.select();

export function getErrorStatus(error: unknown): number | string | null {
  if (!error || typeof error !== "object") return null;
  if ("status" in error) {
    const status = (error as FetchBaseQueryError).status;
    return typeof status === "number" || typeof status === "string"
      ? status
      : null;
  }
  return null;
}

export interface CustomerSessionState {
  customer: CustomerSession | null;
  status: CustomerSessionStatus;
  isLoading: boolean;
  isFetching: boolean;
  isAuthenticated: boolean;
  isUnauthenticated: boolean;
  isAccountUnavailable: boolean;
  isServerError: boolean;
  errorStatus: number | string | null;
  error: unknown;
  refetch: ReturnType<typeof useGetMeQuery>["refetch"];
  isMockMode: boolean;
}

/**
 * Single source of truth for customer authentication state.
 * Subscribes via RTK Query useGetMeQuery() and reads the authoritative
 * memoized getMe cache entry directly so consecutive error transitions
 * (e.g. 401 -> 403) are reflected immediately with zero duplicate auth state.
 */
export function useCustomerSession(): CustomerSessionState {
  const { isFetching, refetch } = useGetMeQuery();
  const queryState = useAppSelector(selectGetMe);

  const { data, error, isLoading, isError, isSuccess, isUninitialized } = queryState;
  const isMockMode = isMockAuthEnabled();
  const hasError = isError || Boolean(error);
  const errorStatus = hasError ? getErrorStatus(error) : null;

  let status: CustomerSessionStatus = "loading";
  let customer: CustomerSession | null = null;

  if (isUninitialized || isLoading || (!hasError && !isSuccess)) {
    status = "loading";
  } else if (hasError) {
    if (errorStatus === 401) {
      status = "unauthenticated";
    } else if (errorStatus === 403) {
      status = "unavailable";
    } else {
      // Network failures, timeouts, and 5xx errors must NOT be treated as logout.
      status = "error";
    }
  } else if (isSuccess && isValidCustomerSession(data)) {
    status = "authenticated";
    customer = data;
  } else if (isSuccess) {
    status = "error";
  }

  return {
    customer,
    status,
    isLoading: status === "loading",
    isFetching,
    isAuthenticated: status === "authenticated",
    isUnauthenticated: status === "unauthenticated",
    isAccountUnavailable: status === "unavailable",
    isServerError: status === "error",
    errorStatus,
    error,
    refetch,
    isMockMode,
  };
}

/**
 * Dual-mode customer logout:
 * - Mock mode: invalidate simulated session and navigate to /signed-out,
 *   where SignedOutPage clears the RTK Query cache after ProtectedRoute unmounts.
 * - Real mode: GET /auth/csrf and submit a top-level POST /auth/logout HTML form.
 */
export function useCustomerLogout() {
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      if (isMockAuthEnabled()) {
        await mockLogout();
        navigate("/signed-out", { replace: true, state: { justSignedOut: true } });
        return;
      }

      await performRealLogout();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to sign out right now. Please try again.";
      setLogoutError(message);
      setIsLoggingOut(false);
      throw err;
    }

    setIsLoggingOut(false);
  }, [navigate]);

  return {
    logout,
    isLoggingOut,
    logoutError,
  };
}
