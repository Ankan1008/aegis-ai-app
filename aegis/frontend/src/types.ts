// Mirrors the backend's Pydantic schemas exactly (see aegis/backend/app/schemas/*.py).
// Keeping these in one file makes it easy to spot drift against the API contract.

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_verified: boolean;
  is_active: boolean;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export type MessageRole = "user" | "assistant" | "system";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  model: string;
  is_pinned: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface ConversationDetail extends Conversation {
  messages: Message[];
}

export interface Preferences {
  custom_instructions: string | null;
  response_style: string | null;
  memory_enabled: boolean;
}

export type MemorySource = "manual" | "auto";

export interface MemoryItem {
  id: string;
  content: string;
  source: MemorySource;
  created_at: string;
}

export interface ApiError {
  detail: string;
}
