// Deliberately NOT part of the zustand authStore: api/client.ts needs to
// read/write tokens, and authStore needs api/client.ts for its HTTP
// calls — importing each other would be circular. Both import this
// instead. React components should use useAuthStore, not this directly.

export interface Tokens {
  accessToken: string | null;
  refreshToken: string | null;
}

const REFRESH_KEY = "aegis_refresh_token";

let tokens: Tokens = {
  accessToken: null, // never persisted — memory-only, cleared on reload by design
  refreshToken: localStorage.getItem(REFRESH_KEY),
};

type Listener = (tokens: Tokens) => void;
const listeners = new Set<Listener>();

export function getTokens(): Tokens {
  return tokens;
}

export function setTokens(next: Partial<Tokens>): void {
  tokens = { ...tokens, ...next };
  if (next.refreshToken !== undefined) {
    if (next.refreshToken) {
      localStorage.setItem(REFRESH_KEY, next.refreshToken);
    } else {
      localStorage.removeItem(REFRESH_KEY);
    }
  }
  listeners.forEach((l) => l(tokens));
}

export function clearTokens(): void {
  setTokens({ accessToken: null, refreshToken: null });
}

export function subscribeTokens(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
