const USER_ID_KEY = "strengthos:userId";

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USER_ID_KEY);
}

export function setStoredUserId(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_ID_KEY, id);
}

export function clearStoredUserId(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(USER_ID_KEY);
}
