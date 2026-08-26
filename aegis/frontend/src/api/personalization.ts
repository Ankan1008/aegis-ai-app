import { apiJson } from "./client";
import type { MemoryItem, Preferences } from "../types";

export async function getPreferences(): Promise<Preferences> {
  return apiJson<Preferences>("/preferences");
}

export async function updatePreferences(patch: Partial<Preferences>): Promise<Preferences> {
  return apiJson<Preferences>("/preferences", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function listMemories(): Promise<MemoryItem[]> {
  return apiJson<MemoryItem[]>("/memories");
}

export async function addMemory(content: string): Promise<MemoryItem> {
  return apiJson<MemoryItem>("/memories", {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function deleteMemory(id: string): Promise<void> {
  await apiJson<void>(`/memories/${id}`, { method: "DELETE" });
}

export async function clearMemories(): Promise<{ deleted_count: number }> {
  return apiJson<{ deleted_count: number }>("/memories", { method: "DELETE" });
}
