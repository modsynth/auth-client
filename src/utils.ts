/**
 * JWT token utilities
 */

export interface JWTPayload {
  sub: string;
  exp: number;
  iat: number;
  [key: string]: any;
}

/**
 * Decode JWT token (without verification)
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = parts[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Check if JWT token is expired
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJWT(token);
  if (!payload) return true;

  const now = Date.now() / 1000;
  return payload.exp < now;
}

/**
 * Get token expiration time in seconds
 */
export function getTokenExpiresIn(token: string): number {
  const payload = decodeJWT(token);
  if (!payload) return 0;

  const now = Date.now() / 1000;
  return Math.max(0, payload.exp - now);
}

/**
 * Storage utilities
 */
export const tokenStorage = {
  get: (key: string = 'auth_token'): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
  },

  set: (token: string, key: string = 'auth_token'): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, token);
  },

  remove: (key: string = 'auth_token'): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },

  clear: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.clear();
  },
};
