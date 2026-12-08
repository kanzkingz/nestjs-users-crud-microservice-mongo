const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";
const TOKEN_KEY = "dashboard-web.accessToken";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable (private mode): user stays signed in for this page only
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Calls dashboard-api with the saved token and returns the JSON body. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message = Array.isArray(body?.message)
      ? body.message.join(", ")
      : (body?.message ?? res.statusText);
    throw new ApiError(message, res.status);
  }
  return body as T;
}

export interface User {
  _id: string;
  username: string;
  name?: string;
  email?: string;
  mobile?: string;
  location?: string;
  avatar?: string;
  roles: string[];
  status: string;
  latestLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResult {
  menus: MenuItem[];
  accessToken: string;
  user: User;
}

export interface MenuItem {
  key: string;
  label: string;
  path?: string;
  icon?: string;
  children?: MenuItem[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const ROLES = ["user", "admin", "superAdmin"] as const;
export const STATUSES = ["active", "suspended"] as const;

/** Every path the menu lets this user open. */
export function menuPaths(menus: MenuItem[]): string[] {
  return menus.flatMap((m) => [...(m.path ? [m.path] : []), ...menuPaths(m.children ?? [])]);
}
