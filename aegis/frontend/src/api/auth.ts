import { apiJson } from "./client";
import type { TokenPair, User } from "../types";

export async function signup(email: string, password: string, fullName?: string): Promise<User> {
  return apiJson<User>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password, full_name: fullName || null }),
  });
}

export async function login(email: string, password: string): Promise<TokenPair> {
  return apiJson<TokenPair>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchMe(): Promise<User> {
  return apiJson<User>("/auth/me");
}

export async function logout(refreshToken: string): Promise<void> {
  await apiJson<void>("/auth/logout", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}
