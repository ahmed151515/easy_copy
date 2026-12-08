const TOKEN_KEY = "easy_copy_token";
const SESSION_NAME_KEY = "session_name";

/**
 * Retrieves the stored JWT session token from sessionStorage.
 */
export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

/**
 * Stores the active JWT session token in sessionStorage.
 */
export function setToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

/**
 * Clears the stored JWT session token from sessionStorage.
 */
export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

/**
 * Retrieves the stored session name from sessionStorage.
 */
export function getSessionName(): string {
  return sessionStorage.getItem(SESSION_NAME_KEY) ?? "";
}

/**
 * Stores the session name in sessionStorage for display purposes.
 */
export function setSessionName(name: string): void {
  sessionStorage.setItem(SESSION_NAME_KEY, name);
}

/**
 * Clears all session credentials, token, name, and any residual legacy keys.
 */
export function clearSessionData(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_NAME_KEY);
  sessionStorage.removeItem("session_pass");
}
