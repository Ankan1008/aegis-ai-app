import { apiFetch, apiJson } from "./client";
import type { Conversation, ConversationDetail } from "../types";

export async function listConversations(
  params: { archived?: boolean; search?: string } = {}
): Promise<Conversation[]> {
  const query = new URLSearchParams();
  if (params.archived) query.set("archived", "true");
  if (params.search) query.set("search", params.search);
  const qs = query.toString();
  return apiJson<Conversation[]>(`/conversations${qs ? `?${qs}` : ""}`);
}

export async function createConversation(title?: string): Promise<Conversation> {
  return apiJson<Conversation>("/conversations", {
    method: "POST",
    body: JSON.stringify({ title: title || null }),
  });
}

export async function getConversation(id: string): Promise<ConversationDetail> {
  return apiJson<ConversationDetail>(`/conversations/${id}`);
}

export async function updateConversation(
  id: string,
  patch: { title?: string; is_pinned?: boolean; is_archived?: boolean }
): Promise<Conversation> {
  return apiJson<Conversation>(`/conversations/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteConversation(id: string): Promise<void> {
  await apiJson<void>(`/conversations/${id}`, { method: "DELETE" });
}

export interface StreamEvent {
  type: "chunk" | "done" | "error";
  text?: string;
  message?: string;
}

/**
 * Parses the backend's SSE stream ("event: X\ndata: Y\n\n" blocks,
 * possibly split across chunk boundaries) from a raw fetch Response body.
 * Native EventSource can't be used here: it doesn't support POST bodies
 * or custom headers, both of which the streaming endpoints need.
 */
async function* parseSSE(response: Response, signal: AbortSignal): AsyncGenerator<StreamEvent> {
  if (!response.body) return;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      if (signal.aborted) {
        await reader.cancel().catch(() => undefined);
        return;
      }

      let result: ReadableStreamReadResult<Uint8Array>;
      try {
        result = await reader.read();
      } catch {
        if (signal.aborted) return; // expected — the abort tore down the stream
        throw new Error("Connection lost while streaming.");
      }

      const { done, value } = result;
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let boundary: number;
      while ((boundary = buffer.indexOf("\n\n")) !== -1) {
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        let eventType = "message";
        let dataLine = "";
        for (const line of rawEvent.split("\n")) {
          if (line.startsWith("event:")) eventType = line.slice(6).trim();
          else if (line.startsWith("data:")) dataLine = line.slice(5).trim();
        }
        if (!dataLine) continue;

        let parsed: Record<string, unknown>;
        try {
          parsed = JSON.parse(dataLine);
        } catch {
          continue;
        }

        if (eventType === "error") {
          yield { type: "error", message: String(parsed.message ?? "Something went wrong.") };
        } else if (eventType === "done") {
          yield { type: "done" };
        } else if (typeof parsed.text === "string") {
          yield { type: "chunk", text: parsed.text };
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

async function* streamRequest(
  path: string,
  method: string,
  body: unknown,
  signal: AbortSignal
): AsyncGenerator<StreamEvent> {
  let response: Response;
  try {
    response = await apiFetch(path, {
      method,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    if (signal.aborted) return;
    yield { type: "error", message: "Could not reach the server." };
    return;
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) message = data.detail;
    } catch {
      // ignore
    }
    yield { type: "error", message };
    return;
  }

  yield* parseSSE(response, signal);
}

export function streamSendMessage(
  conversationId: string,
  content: string,
  fileIds: string[],
  signal: AbortSignal
): AsyncGenerator<StreamEvent> {
  return streamRequest(
    `/conversations/${conversationId}/messages`,
    "POST",
    { content, file_ids: fileIds },
    signal
  );
}

export function streamRegenerate(conversationId: string, signal: AbortSignal): AsyncGenerator<StreamEvent> {
  return streamRequest(`/conversations/${conversationId}/messages/regenerate`, "POST", undefined, signal);
}

export function streamEditMessage(
  conversationId: string,
  messageId: string,
  content: string,
  signal: AbortSignal
): AsyncGenerator<StreamEvent> {
  return streamRequest(
    `/conversations/${conversationId}/messages/${messageId}`,
    "PATCH",
    { content },
    signal
  );
}
