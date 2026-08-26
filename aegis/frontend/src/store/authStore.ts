import { create } from "zustand";
import { fetchMe, login as apiLogin, signup as apiSignup, logout as apiLogout } from "../api/auth";
import { getTokens, setTokens, clearTokens } from "../api/tokenStore";
import type { User } from "../types";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: "idle",
  error: null,

  bootstrap: async () => {
    const { refreshToken } = getTokens();
    if (!refreshToken) {
      set({ status: "unauthenticated" });
      return;
    }
    set({ status: "loading" });
    try {
      // No access token exists yet on a fresh page load (it's memory-only
      // by design) — the request below will 401 once, and api/client.ts's
      // automatic refresh-on-401 logic will use the stored refresh token
      // to obtain a fresh pair transparently before retrying.
      const me = await fetchMe();
      set({ user: me, status: "authenticated" });
    } catch {
      clearTokens();
      set({ user: null, status: "unauthenticated" });
    }
  },

  login: async (email, password) => {
    set({ status: "loading", error: null });
    try {
      const tokens = await apiLogin(email, password);
      setTokens({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token });
      const me = await fetchMe();
      set({ user: me, status: "authenticated" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed.";
      set({ status: "unauthenticated", error: message });
      throw err;
    }
  },

  signup: async (email, password, fullName) => {
    set({ status: "loading", error: null });
    try {
      await apiSignup(email, password, fullName);
      // Reuse login() rather than duplicate the token-handling logic.
      await get().login(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Signup failed.";
      set({ status: "unauthenticated", error: message });
      throw err;
    }
  },

  logout: async () => {
    const { refreshToken } = getTokens();
    if (refreshToken) {
      try {
        await apiLogout(refreshToken);
      } catch {
        // Best-effort server-side revocation — clear local state regardless.
      }
    }
    clearTokens();
    set({ user: null, status: "unauthenticated" });
  },

  clearError: () => set({ error: null }),
}));
