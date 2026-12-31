const USER_ID_KEY = "strengthos:userId";
const AUTH_TOKEN_KEY = "strengthos:authToken";

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USER_ID_KEY);
}

export function setStoredUserId(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_ID_KEY, id);
}

export function getStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setStoredAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearStoredUserId(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_ID_KEY);
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}
