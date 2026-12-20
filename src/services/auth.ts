/**
 * Legacy helper kept strictly as a cookie-session safe passthrough so existing
 * catalogApi and orderApi integrations remain unchanged.
 *
 * Customer authentication uses server-side Secure, HttpOnly, SameSite=Lax
 * cookies via /api/me. No JWTs, bearer tokens, or credentials are stored in
 * browser storage.
 */
export const prepareAuthorizationHeader = (headers: Headers): Headers => {
  return headers;
};
